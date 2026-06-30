from datetime import datetime, timedelta
from collections import Counter

from flask import Blueprint, jsonify
from sqlalchemy import func

from extensions import db
from models import Candidate, Skill, Education, Upload, candidate_skills

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")
analytics_bp = Blueprint("analytics", __name__, url_prefix="/api/analytics")


@dashboard_bp.get("")
def get_dashboard():
    today = datetime.utcnow().date()
    total_candidates = Candidate.query.count()
    uploaded_today = Candidate.query.filter(func.date(Candidate.created_at) == today).count()
    total_skills = Skill.query.count()

    top_skills_rows = (
        db.session.query(Skill.name, func.count(candidate_skills.c.candidate_id).label("cnt"))
        .join(candidate_skills, Skill.id == candidate_skills.c.skill_id)
        .group_by(Skill.name)
        .order_by(func.count(candidate_skills.c.candidate_id).desc())
        .limit(10)
        .all()
    )
    most_common_skills = [{"skill": name, "count": cnt} for name, cnt in top_skills_rows]

    exp_buckets = {"0-1": 0, "1-3": 0, "3-5": 0, "5-10": 0, "10+": 0}
    for (years,) in db.session.query(Candidate.total_experience_years).all():
        years = years or 0
        if years < 1:
            exp_buckets["0-1"] += 1
        elif years < 3:
            exp_buckets["1-3"] += 1
        elif years < 5:
            exp_buckets["3-5"] += 1
        elif years < 10:
            exp_buckets["5-10"] += 1
        else:
            exp_buckets["10+"] += 1

    degree_rows = (
        db.session.query(Education.degree, func.count(Education.id))
        .filter(Education.degree.isnot(None))
        .group_by(Education.degree)
        .all()
    )
    education_distribution = [{"degree": d or "Unknown", "count": c} for d, c in degree_rows]

    trend = []
    for i in range(13, -1, -1):
        day = today - timedelta(days=i)
        count = Candidate.query.filter(func.date(Candidate.created_at) == day).count()
        trend.append({"date": day.isoformat(), "count": count})

    status_rows = db.session.query(Upload.status, func.count(Upload.id)).group_by(Upload.status).all()
    resume_status = [{"status": s, "count": c} for s, c in status_rows]

    recent = Candidate.query.order_by(Candidate.created_at.desc()).limit(8).all()

    return jsonify({
        "total_candidates": total_candidates,
        "uploaded_today": uploaded_today,
        "total_skills": total_skills,
        "most_common_skills": most_common_skills,
        "experience_distribution": [{"range": k, "count": v} for k, v in exp_buckets.items()],
        "education_distribution": education_distribution,
        "resume_upload_trend": trend,
        "resume_status": resume_status,
        "recent_uploads": [c.to_dict() for c in recent],
    })


@analytics_bp.get("")
def get_analytics():
    top_companies_rows = (
        db.session.query(Candidate.current_company, func.count(Candidate.id))
        .filter(Candidate.current_company.isnot(None))
        .group_by(Candidate.current_company)
        .order_by(func.count(Candidate.id).desc())
        .limit(10)
        .all()
    )
    top_colleges_rows = (
        db.session.query(Education.college, func.count(Education.id))
        .filter(Education.college.isnot(None))
        .group_by(Education.college)
        .order_by(func.count(Education.id).desc())
        .limit(10)
        .all()
    )
    locations_rows = (
        db.session.query(Candidate.city, func.count(Candidate.id))
        .filter(Candidate.city.isnot(None))
        .group_by(Candidate.city)
        .order_by(func.count(Candidate.id).desc())
        .limit(10)
        .all()
    )
    category_rows = (
        db.session.query(Candidate.category, func.count(Candidate.id))
        .group_by(Candidate.category)
        .all()
    )

    return jsonify({
        "top_companies": [{"company": c, "count": n} for c, n in top_companies_rows],
        "top_colleges": [{"college": c, "count": n} for c, n in top_colleges_rows],
        "candidate_locations": [{"city": c, "count": n} for c, n in locations_rows],
        "category_distribution": [{"category": c or "Uncategorized", "count": n} for c, n in category_rows],
    })
