"""Duplicate candidate detection by email / phone / LinkedIn / fuzzy resume text similarity."""
from rapidfuzz import fuzz
from models import Candidate


def find_duplicate(email, phone, linkedin, resume_text):
    query = Candidate.query
    if email:
        existing = query.filter(Candidate.email == email).first()
        if existing:
            return existing
    if phone:
        existing = query.filter(Candidate.phone == phone).first()
        if existing:
            return existing
    if linkedin:
        existing = query.filter(Candidate.linkedin == linkedin).first()
        if existing:
            return existing

    # Fuzzy resume-text similarity check against recent candidates
    if resume_text:
        recent = Candidate.query.order_by(Candidate.id.desc()).limit(200).all()
        for candidate in recent:
            if not candidate.resume_text:
                continue
            score = fuzz.token_set_ratio(resume_text[:3000], candidate.resume_text[:3000])
            if score >= 92:
                return candidate
    return None
