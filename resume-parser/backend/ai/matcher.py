"""Job-description <-> resume matching using TF-IDF cosine similarity,
plus explicit skill-set comparison."""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from utils.skills_dict import ALL_SKILLS
from parser.resume_parser import _extract_skills


def match_resume_to_job(resume_text, job_description_text):
    documents = [resume_text or "", job_description_text or ""]
    try:
        vectorizer = TfidfVectorizer(stop_words="english")
        tfidf_matrix = vectorizer.fit_transform(documents)
        similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
    except ValueError:
        similarity = 0.0

    resume_skills = set(_extract_skills(resume_text))
    job_skills = set(_extract_skills(job_description_text))

    matching_skills = sorted(resume_skills.intersection(job_skills))
    missing_skills = sorted(job_skills - resume_skills)
    recommended_skills = sorted(set(ALL_SKILLS).intersection(job_skills) - resume_skills)

    # Blend TF-IDF text similarity with skill-set overlap for a more
    # meaningful match percentage than raw cosine similarity alone.
    skill_overlap_ratio = (
        len(matching_skills) / len(job_skills) if job_skills else 0.0
    )
    match_percentage = round((0.5 * similarity + 0.5 * skill_overlap_ratio) * 100, 1)

    return {
        "match_percentage": min(match_percentage, 100.0),
        "matching_skills": matching_skills,
        "missing_skills": missing_skills,
        "recommended_skills": recommended_skills,
    }
