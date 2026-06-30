"""Resume / job-category classification by skill-overlap scoring."""
from utils.skills_dict import CATEGORY_SKILLS


def classify_resume(skills):
    skills_low = set(s.lower() for s in skills)
    best_category, best_score, best_overlap = "Uncategorized", 0.0, 0
    for category, cat_skills in CATEGORY_SKILLS.items():
        overlap = len(skills_low.intersection(set(cat_skills)))
        ratio = overlap / len(cat_skills)
        # Prefer the category with the highest proportion of its defining
        # skills present, tie-broken by raw overlap count.
        if (ratio, overlap) > (best_score, best_overlap):
            best_score, best_overlap, best_category = ratio, overlap, category
    return best_category if best_overlap > 0 else "Uncategorized"
