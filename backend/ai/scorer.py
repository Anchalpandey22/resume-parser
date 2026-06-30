"""Resume scoring (0-100) and ATS compatibility scoring."""
from utils.skills_dict import SECTION_HEADERS


def calculate_resume_score(parsed):
    skills_score = min(len(parsed.get("skills", [])) / 12, 1.0) * 30
    exp_score = min(parsed.get("total_experience_years", 0) / 8, 1.0) * 25
    edu_score = (20 if parsed.get("education") else 0)
    proj_score = min(len(parsed.get("projects", [])) / 3, 1.0) * 15
    cert_score = min(len(parsed.get("certifications", [])) / 2, 1.0) * 10
    total = round(skills_score + exp_score + edu_score + proj_score + cert_score, 1)
    return min(total, 100.0)


def calculate_ats_score(resume_text, parsed):
    text_low = (resume_text or "").lower()
    required_sections = ["experience", "education", "skills", "summary"]
    present_sections = []
    missing_sections = []
    for section in required_sections:
        headers = SECTION_HEADERS.get(section, [section])
        if any(h in text_low for h in headers):
            present_sections.append(section)
        else:
            missing_sections.append(section)

    common_ats_keywords = [
        "experience", "skills", "education", "achievements", "responsibilities",
        "team", "project", "results", "certified",
    ]
    missing_keywords = [k for k in common_ats_keywords if k not in text_low]

    formatting_issues = []
    if len(resume_text or "") < 400:
        formatting_issues.append("Resume content seems too short for a complete profile.")
    if not parsed.get("email"):
        formatting_issues.append("No email address detected — ensure it's in plain text, not an image.")
    if not parsed.get("phone"):
        formatting_issues.append("No phone number detected.")
    if "table" in text_low[:50]:
        pass  # placeholder for future table-detection heuristics

    score = 100
    score -= len(missing_sections) * 12
    score -= min(len(missing_keywords), 6) * 3
    score -= len(formatting_issues) * 8
    score = max(min(score, 100), 0)

    recommendations = []
    if missing_sections:
        recommendations.append(f"Add clearly labeled sections for: {', '.join(missing_sections)}.")
    if missing_keywords:
        recommendations.append(f"Consider including keywords like: {', '.join(missing_keywords[:5])}.")
    if formatting_issues:
        recommendations.extend(formatting_issues)
    if not recommendations:
        recommendations.append("Resume looks well-structured for ATS parsing.")

    return {
        "ats_score": float(score),
        "missing_sections": missing_sections,
        "missing_keywords": missing_keywords,
        "recommendations": recommendations,
    }


def generate_summary(parsed):
    name = parsed.get("full_name") or "The candidate"
    exp_years = parsed.get("total_experience_years", 0)
    top_skills = ", ".join(parsed.get("skills", [])[:6]) or "no specific skills detected"
    degree = None
    if parsed.get("education"):
        degree = parsed["education"][0].get("degree")
    edu_text = f" holds a {degree}" if degree else ""
    exp_text = f"with about {exp_years} years of professional experience" if exp_years else "with limited listed professional experience"

    return (
        f"{name} is a candidate {exp_text}{edu_text}, skilled in {top_skills}. "
        f"They have listed {len(parsed.get('projects', []))} project(s) and "
        f"{len(parsed.get('certifications', []))} certification(s) on their resume."
    )
