from functools import wraps

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity

from extensions import db
from models import User, Skill, Upload, AuditLog

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")


def admin_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        if get_jwt().get("role") != "admin":
            return jsonify({"error": "Admin access required."}), 403
        return fn(*args, **kwargs)
    return wrapper


@admin_bp.get("/users")
@admin_required
def list_users():
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify({"users": [u.to_dict() for u in users]})


@admin_bp.delete("/users/<int:user_id>")
@admin_required
def delete_user(user_id):
    user = User.query.get_or_404(user_id)
    db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "User deleted."})


@admin_bp.post("/users/<int:user_id>/reset-password")
@admin_required
def admin_reset_password(user_id):
    data = request.get_json(force=True) or {}
    new_password = data.get("password") or "ChangeMe123!"
    user = User.query.get_or_404(user_id)
    user.set_password(new_password)
    db.session.commit()
    return jsonify({"message": f"Password reset for {user.email}.", "temporary_password": new_password})


@admin_bp.get("/skills")
@admin_required
def list_skills():
    skills = Skill.query.order_by(Skill.name).all()
    return jsonify({"skills": [{"id": s.id, "name": s.name, "category": s.category} for s in skills]})


@admin_bp.post("/skills")
@admin_required
def add_skill():
    data = request.get_json(force=True) or {}
    name = (data.get("name") or "").strip()
    if not name:
        return jsonify({"error": "Skill name is required."}), 400
    if Skill.query.filter(db.func.lower(Skill.name) == name.lower()).first():
        return jsonify({"error": "Skill already exists."}), 409
    skill = Skill(name=name, category=data.get("category"))
    db.session.add(skill)
    db.session.commit()
    return jsonify({"message": "Skill added.", "skill": {"id": skill.id, "name": skill.name}}), 201


@admin_bp.get("/upload-logs")
@admin_required
def upload_logs():
    logs = Upload.query.order_by(Upload.uploaded_at.desc()).limit(200).all()
    return jsonify({"logs": [{
        "id": l.id, "filename": l.filename, "status": l.status,
        "error_message": l.error_message, "uploaded_at": l.uploaded_at.isoformat(),
        "candidate_id": l.candidate_id,
    } for l in logs]})


@admin_bp.get("/audit-logs")
@admin_required
def audit_logs():
    logs = AuditLog.query.order_by(AuditLog.created_at.desc()).limit(200).all()
    return jsonify({"logs": [{
        "id": l.id, "user_id": l.user_id, "action": l.action,
        "details": l.details, "created_at": l.created_at.isoformat(),
    } for l in logs]})
