from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from extensions import db
from models import Candidate, JobDescription, JobMatchResult
from ai.matcher import match_resume_to_job

job_bp = Blueprint("job", __name__, url_prefix="/api/job")


@job_bp.post("/match")
@jwt_required()
def match_job():
    data = request.get_json(force=True) or {}
    description_text = (data.get("job_description") or "").strip()
    title = data.get("title", "Untitled Position")
    candidate_id = data.get("candidate_id")
    top_n = int(data.get("top_n", 10))

    if not description_text:
        return jsonify({"error": "job_description is required."}), 400

    job = JobDescription(title=title, description_text=description_text,
                          created_by=int(get_jwt_identity()))
    db.session.add(job)
    db.session.flush()

    if candidate_id:
        candidates = Candidate.query.filter(Candidate.id == candidate_id).all()
    else:
        candidates = Candidate.query.order_by(Candidate.created_at.desc()).limit(500).all()

    results = []
    for candidate in candidates:
        match = match_resume_to_job(candidate.resume_text or "", description_text)
        results.append({
            "candidate_id": candidate.id,
            "full_name": candidate.full_name,
            "email": candidate.email,
            **match,
        })
        db.session.add(JobMatchResult(
            job_id=job.id, candidate_id=candidate.id,
            match_percentage=match["match_percentage"],
            matching_skills=",".join(match["matching_skills"]),
            missing_skills=",".join(match["missing_skills"]),
        ))

    db.session.commit()
    results.sort(key=lambda r: r["match_percentage"], reverse=True)
    return jsonify({"job_id": job.id, "ranking": results[:top_n]})
