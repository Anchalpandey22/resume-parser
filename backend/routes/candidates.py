import os
from flask import Blueprint, request, jsonify, current_app, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity

from extensions import db
from models import Candidate, Skill, Education, Experience, Project, Certification, AuditLog
from utils.validators import paginate_query

candidates_bp = Blueprint("candidates", __name__, url_prefix="/api/candidates")


@candidates_bp.get("")
def list_candidates():
    query = Candidate.query

    name = request.args.get("name")
    email = request.args.get("email")
    skill = request.args.get("skill")
    degree = request.args.get("degree")
    min_experience = request.args.get("min_experience")
    company = request.args.get("company")
    city = request.args.get("city")
    university = request.args.get("university")
    certification = request.args.get("certification")
    category = request.args.get("category")
    status = request.args.get("status")
    sort_by = request.args.get("sort_by", "created_at")
    order = request.args.get("order", "desc")

    if name:
        query = query.filter(Candidate.full_name.ilike(f"%{name}%"))
    if email:
        query = query.filter(Candidate.email.ilike(f"%{email}%"))
    if city:
        query = query.filter(Candidate.city.ilike(f"%{city}%"))
    if category:
        query = query.filter(Candidate.category == category)
    if status:
        query = query.filter(Candidate.status == status)
    if min_experience:
        try:
            query = query.filter(Candidate.total_experience_years >= float(min_experience))
        except ValueError:
            pass
    if skill:
        query = query.join(Candidate.skills).filter(Skill.name.ilike(f"%{skill}%"))
    if degree:
        query = query.join(Education).filter(Education.degree.ilike(f"%{degree}%"))
    if university:
        query = query.join(Education).filter(Education.university.ilike(f"%{university}%"))
    if company:
        query = query.join(Experience).filter(Experience.company.ilike(f"%{company}%"))
    if certification:
        query = query.join(Certification).filter(Certification.name.ilike(f"%{certification}%"))

    sort_column = getattr(Candidate, sort_by, Candidate.created_at)
    query = query.order_by(sort_column.desc() if order == "desc" else sort_column.asc())
    query = query.distinct()

    page = request.args.get("page", 1)
    per_page = request.args.get("per_page", 10)
    items, total, page, per_page = paginate_query(query, page, per_page)

    return jsonify({
        "items": [c.to_dict() for c in items],
        "total": total,
        "page": page,
        "per_page": per_page,
        "pages": max((total + per_page - 1) // per_page, 1),
    })


@candidates_bp.get("/<int:candidate_id>")
def get_candidate(candidate_id):
    candidate = Candidate.query.get_or_404(candidate_id)
    return jsonify({"candidate": candidate.to_dict(detailed=True)})


@candidates_bp.put("/<int:candidate_id>")
@jwt_required()
def update_candidate(candidate_id):
    candidate = Candidate.query.get_or_404(candidate_id)
    data = request.get_json(force=True) or {}

    editable_fields = [
        "full_name", "email", "phone", "address", "city", "dob", "gender", "nationality",
        "linkedin", "github", "portfolio", "website", "twitter", "category", "status",
        "total_experience_years", "current_company", "summary",
    ]
    for field in editable_fields:
        if field in data:
            setattr(candidate, field, data[field])

    if "skills" in data and isinstance(data["skills"], list):
        skills = []
        for name in data["skills"]:
            skill = Skill.query.filter(db.func.lower(Skill.name) == name.lower()).first()
            if not skill:
                skill = Skill(name=name)
                db.session.add(skill)
                db.session.flush()
            skills.append(skill)
        candidate.skills = skills

    db.session.commit()
    db.session.add(AuditLog(user_id=int(get_jwt_identity()), action="update_candidate",
                             details=f"Updated candidate #{candidate_id}"))
    db.session.commit()
    return jsonify({"message": "Candidate updated successfully.", "candidate": candidate.to_dict(detailed=True)})


@candidates_bp.delete("/<int:candidate_id>")
@jwt_required()
def delete_candidate(candidate_id):
    candidate = Candidate.query.get_or_404(candidate_id)
    resume_path = candidate.resume_path
    db.session.delete(candidate)
    db.session.commit()
    if resume_path and os.path.exists(resume_path):
        try:
            os.remove(resume_path)
        except OSError:
            pass
    db.session.add(AuditLog(user_id=int(get_jwt_identity()), action="delete_candidate",
                             details=f"Deleted candidate #{candidate_id}"))
    db.session.commit()
    return jsonify({"message": "Candidate deleted successfully."})


@candidates_bp.get("/<int:candidate_id>/resume")
def download_resume(candidate_id):
    candidate = Candidate.query.get_or_404(candidate_id)
    if not candidate.resume_path or not os.path.exists(candidate.resume_path):
        return jsonify({"error": "Resume file not found on server."}), 404
    return send_file(candidate.resume_path, as_attachment=False,
                      download_name=candidate.resume_filename)
