import os
import uuid
from datetime import datetime, timedelta

from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename

from extensions import db
from models import Candidate, Skill, Education, Experience, Project, Certification, Language, Upload, AuditLog
from utils.validators import allowed_file, get_extension
from parser.extractor import extract_text
from parser.resume_parser import parse_resume
from ai.scorer import calculate_resume_score, calculate_ats_score, generate_summary
from ai.classifier import classify_resume
from ai.duplicate import find_duplicate

resume_bp = Blueprint("resume", __name__, url_prefix="/api/resume")


def _get_or_create_skills(skill_names):
    skills = []
    for name in skill_names:
        skill = Skill.query.filter(db.func.lower(Skill.name) == name.lower()).first()
        if not skill:
            skill = Skill(name=name)
            db.session.add(skill)
            db.session.flush()
        skills.append(skill)
    return skills


def _process_single_file(file_storage, user_id):
    filename = secure_filename(file_storage.filename)
    if not filename or not allowed_file(filename):
        return None, {"filename": filename or "unknown", "status": "failed",
                       "error": "Invalid file type. Only PDF, DOC and DOCX are supported."}

    unique_name = f"{uuid.uuid4().hex}_{filename}"
    save_path = os.path.join(current_app.config["UPLOAD_FOLDER"], unique_name)
    file_storage.save(save_path)

    if os.path.getsize(save_path) > current_app.config["MAX_CONTENT_LENGTH"]:
        os.remove(save_path)
        return None, {"filename": filename, "status": "failed", "error": "File exceeds 10 MB limit."}

    try:
        text = extract_text(save_path)
    except Exception as e:
        return None, {"filename": filename, "status": "failed", "error": f"Could not extract text: {e}"}

    if not text or len(text.strip()) < 20:
        return None, {"filename": filename, "status": "failed",
                       "error": "No readable text found in resume (try a clearer scan or different format)."}

    parsed = parse_resume(text)

    duplicate = find_duplicate(parsed.get("email"), parsed.get("phone"), parsed.get("linkedin"), text)
    if duplicate:
        return None, {"filename": filename, "status": "duplicate",
                       "error": f"Duplicate of existing candidate #{duplicate.id} ({duplicate.full_name or duplicate.email}).",
                       "candidate_id": duplicate.id}

    category = classify_resume(parsed.get("skills", []))
    resume_score = calculate_resume_score(parsed)
    ats = calculate_ats_score(text, parsed)
    summary = generate_summary(parsed)

    candidate = Candidate(
        full_name=parsed.get("full_name"),
        email=parsed.get("email"),
        phone=parsed.get("phone"),
        city=parsed.get("city"),
        linkedin=parsed.get("linkedin"),
        github=parsed.get("github"),
        portfolio=parsed.get("portfolio"),
        twitter=parsed.get("twitter"),
        resume_filename=filename,
        resume_path=save_path,
        resume_text=text,
        category=category,
        total_experience_years=parsed.get("total_experience_years", 0),
        current_company=parsed.get("current_company"),
        resume_score=resume_score,
        ats_score=ats["ats_score"],
        ats_missing_keywords=",".join(ats["missing_keywords"]),
        ats_missing_sections=",".join(ats["missing_sections"]),
        ats_recommendations="|".join(ats["recommendations"]),
        summary=summary,
        uploaded_by=user_id,
    )
    candidate.skills = _get_or_create_skills(parsed.get("skills", []))
    db.session.add(candidate)
    db.session.flush()

    for e in parsed.get("education", []):
        db.session.add(Education(candidate_id=candidate.id, **e))
    for e in parsed.get("experience", []):
        db.session.add(Experience(candidate_id=candidate.id, **e))
    for p in parsed.get("projects", []):
        db.session.add(Project(candidate_id=candidate.id, **p))
    for c in parsed.get("certifications", []):
        db.session.add(Certification(candidate_id=candidate.id, **c))
    for lang in parsed.get("languages", []):
        db.session.add(Language(candidate_id=candidate.id, name=lang))

    db.session.commit()
    return candidate, {"filename": filename, "status": "success", "candidate_id": candidate.id}


@resume_bp.post("/upload")
@jwt_required()
def upload_resume():
    user_id = int(get_jwt_identity())
    files = request.files.getlist("resumes") or request.files.getlist("resume")
    if not files:
        return jsonify({"error": "No file(s) provided. Use form field 'resumes'."}), 400

    results = []
    for f in files:
        candidate, result = _process_single_file(f, user_id)
        results.append(result)
        db.session.add(Upload(
            candidate_id=result.get("candidate_id"),
            filename=result["filename"],
            status=result["status"],
            error_message=result.get("error"),
            uploaded_by=user_id,
        ))
    db.session.commit()
    db.session.add(AuditLog(user_id=user_id, action="upload_resume",
                             details=f"Uploaded {len(files)} file(s)"))
    db.session.commit()

    success_count = sum(1 for r in results if r["status"] == "success")
    return jsonify({
        "message": f"{success_count}/{len(results)} resume(s) processed successfully.",
        "results": results,
    }), 201
