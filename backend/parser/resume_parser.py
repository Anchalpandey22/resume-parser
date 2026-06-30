"""
Core resume entity-extraction logic: name, contact info, social links,
skills, education, experience, projects, certifications, languages.

Uses a hybrid approach: regex/heuristics for structured fields (fast,
reliable for emails/phones/links/dates) + spaCy NER for candidate name
detection. spaCy is loaded lazily and lazily-degrades to a heuristic if the
model isn't installed, so the app still runs without the ~50-600MB model.
"""
import re
import logging
from datetime import datetime

from utils.skills_dict import ALL_SKILLS, SECTION_HEADERS

logger = logging.getLogger(__name__)

_NLP = None
_NLP_LOAD_ATTEMPTED = False

EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
PHONE_RE = re.compile(r"\+?\d[\d\s\-().]{7,16}\d")
LINKEDIN_RE = re.compile(r"(https?://)?(www\.)?linkedin\.com/[a-zA-Z0-9_\-/]+", re.I)
GITHUB_RE = re.compile(r"(https?://)?(www\.)?github\.com/[a-zA-Z0-9_\-/]+", re.I)
TWITTER_RE = re.compile(r"(https?://)?(www\.)?(twitter|x)\.com/[a-zA-Z0-9_\-/]+", re.I)
URL_RE = re.compile(r"(https?://)?(www\.)?[a-zA-Z0-9\-]+\.[a-zA-Z]{2,}(/[a-zA-Z0-9_\-./?=&%]*)?")
CGPA_RE = re.compile(r"\bCGPA[:\s]*(\d{1,2}\.\d{1,2}|\d{1,2})\b", re.I)
PERCENT_RE = re.compile(r"\b(\d{2,3}(\.\d{1,2})?)\s?%")
YEAR_RE = re.compile(r"\b(?:19|20)\d{2}\b")
DATE_RANGE_RE = re.compile(
    r"(?P<start>(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}|\d{1,2}/\d{4}|\d{4})"
    r"\s*(-|–|to)\s*"
    r"(?P<end>(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s*\d{4}|\d{1,2}/\d{4}|\d{4}|[Pp]resent|[Cc]urrent)",
)
DEGREE_KEYWORDS = [
    "b.tech", "btech", "b.e", "be ", "bachelor", "b.sc", "bsc", "bca", "bba",
    "m.tech", "mtech", "m.e", "me ", "master", "m.sc", "msc", "mca", "mba",
    "ph.d", "phd", "doctorate", "diploma", "associate degree",
]


def _get_nlp():
    """Lazily load spaCy model; fall back gracefully if unavailable."""
    global _NLP, _NLP_LOAD_ATTEMPTED
    if _NLP is not None or _NLP_LOAD_ATTEMPTED:
        return _NLP
    _NLP_LOAD_ATTEMPTED = True
    try:
        import spacy
        try:
            _NLP = spacy.load("en_core_web_lg")
        except OSError:
            try:
                _NLP = spacy.load("en_core_web_sm")
            except OSError:
                logger.warning(
                    "No spaCy model installed. Run "
                    "`python -m spacy download en_core_web_sm` for better name "
                    "detection. Falling back to heuristic name extraction."
                )
                _NLP = None
    except Exception as e:  # pragma: no cover
        logger.warning("spaCy unavailable: %s", e)
        _NLP = None
    return _NLP


def parse_resume(text):
    text = text or ""
    lines = [l.strip() for l in text.splitlines() if l.strip()]

    data = {
        "full_name": _extract_name(text, lines),
        "email": _first_match(EMAIL_RE, text),
        "phone": _extract_phone(text),
        "linkedin": _first_match(LINKEDIN_RE, text),
        "github": _first_match(GITHUB_RE, text),
        "twitter": _first_match(TWITTER_RE, text),
        "portfolio": _extract_portfolio(text),
        "city": _extract_city(text),
        "skills": _extract_skills(text),
        "education": _extract_education(text),
        "experience": _extract_experience(text),
        "projects": _extract_projects(text),
        "certifications": _extract_certifications(text),
        "languages": _extract_languages(text),
    }
    data["total_experience_years"] = _total_experience_years(data["experience"])
    data["current_company"] = next(
        (e["company"] for e in data["experience"] if e.get("is_current")), None
    )
    return data


def _first_match(pattern, text):
    m = pattern.search(text)
    return m.group(0) if m else None


def _extract_phone(text):
    for m in PHONE_RE.finditer(text):
        digits = re.sub(r"\D", "", m.group(0))
        if 9 <= len(digits) <= 13:
            return m.group(0).strip()
    return None


def _extract_portfolio(text):
    for m in URL_RE.finditer(text):
        url = m.group(0)
        low = url.lower()
        if any(s in low for s in ["linkedin.com", "github.com", "twitter.com", "x.com"]):
            continue
        if any(s in low for s in ["@", " "]):
            continue
        if "." in url and len(url) > 6:
            return url
    return None


def _extract_city(text):
    # Heuristic: look line-by-line in the first 10 lines for "City, ST/Country"
    # patterns. Each line is checked independently so the match can't bleed
    # across a newline into an unrelated section header, and lines that are
    # really a skills list (e.g. "Python, React") are skipped.
    from utils.skills_dict import ALL_SKILLS
    skills_low = set(ALL_SKILLS)
    for line in text.splitlines()[:10]:
        stripped = line.strip()
        if stripped.isupper():
            continue  # skip section headers like "SKILLS"
        m = re.search(r"\b([A-Z][a-zA-Z]+(?:[ ][A-Z][a-zA-Z]+)?),[ ]?([A-Z]{2}|[A-Z][a-zA-Z]+)\b", line)
        if not m:
            continue
        words_in_match = re.findall(r"[A-Za-z]+", m.group(0))
        if any(w.lower() in skills_low for w in words_in_match):
            continue
        return m.group(0)
    return None


def _extract_name(text, lines):
    nlp = _get_nlp()
    if nlp is not None:
        try:
            head_text = "\n".join(lines[:5])
            doc = nlp(head_text)
            for ent in doc.ents:
                if ent.label_ == "PERSON" and 1 < len(ent.text.split()) <= 4:
                    return ent.text.strip()
        except Exception as e:  # pragma: no cover
            logger.warning("spaCy NER failed: %s", e)

    # Heuristic fallback: first non-empty line that looks like "First Last"
    for line in lines[:5]:
        clean = line.strip()
        if EMAIL_RE.search(clean) or PHONE_RE.search(clean):
            continue
        words = clean.split()
        if 1 < len(words) <= 4 and all(w.replace(".", "").isalpha() for w in words):
            return clean.title()
    return lines[0].title() if lines else None


def _extract_skills(text):
    low = text.lower()
    found = []
    for skill in ALL_SKILLS:
        pattern = r"(?<![a-zA-Z0-9])" + re.escape(skill.lower()) + r"(?![a-zA-Z0-9])"
        if re.search(pattern, low):
            found.append(skill)
    return sorted(set(found))


def _get_section(text, section_key):
    """Return the chunk of text belonging to a named resume section,
    based on common header keywords, up to the next recognised header."""
    lines = text.splitlines()
    headers_flat = [(h, key) for key, hs in SECTION_HEADERS.items() for h in hs]
    start_idx = None
    for i, line in enumerate(lines):
        norm = line.strip().lower().strip(":")
        for header, key in headers_flat:
            if key == section_key and norm == header:
                start_idx = i
                break
        if start_idx is not None:
            break
    if start_idx is None:
        return ""
    end_idx = len(lines)
    for j in range(start_idx + 1, len(lines)):
        norm = lines[j].strip().lower().strip(":")
        if any(norm == h for h, key in headers_flat if key != section_key):
            end_idx = j
            break
    return "\n".join(lines[start_idx + 1:end_idx])


def _extract_education(text):
    section = _get_section(text, "education") or text
    results = []
    blocks = [b for b in re.split(r"\n\s*\n", section) if b.strip()] or [section]
    for block in blocks:
        low = block.lower()
        degree = next((d for d in DEGREE_KEYWORDS if d in low), None)
        if not degree and not re.search(r"university|college|institute", low):
            continue
        # Search line-by-line for the college name so the match can't bleed
        # across newlines into unrelated text (e.g. a trailing "CGPA" line).
        college = None
        for line in block.splitlines():
            line = line.strip()
            if re.search(r"(College|Institute|University|School)", line, re.I) and ":" not in line:
                college = re.sub(r"\s{2,}", " ", line)
                break
        cgpa_m = CGPA_RE.search(block)
        pct_m = PERCENT_RE.search(block)
        year_m = YEAR_RE.findall(block)
        results.append({
            "degree": degree.upper() if degree else None,
            "branch": None,
            "college": college,
            "university": None,
            "percentage": pct_m.group(1) + "%" if pct_m else None,
            "cgpa": cgpa_m.group(1) if cgpa_m else None,
            "passing_year": year_m[-1] if year_m else None,
        })
    return results


def _extract_experience(text):
    section = _get_section(text, "experience") or ""
    results = []
    if not section:
        return results
    blocks = [b for b in re.split(r"\n\s*\n", section) if b.strip()]
    for block in blocks:
        date_m = DATE_RANGE_RE.search(block)
        lines = [l.strip() for l in block.splitlines() if l.strip()]
        if not lines:
            continue
        company = None
        position = None
        for line in lines[:2]:
            if re.search(r"\b(inc|ltd|llc|technologies|systems|solutions|labs|corp|company|pvt)\b", line, re.I):
                company = line
            elif position is None:
                position = line
        is_current = bool(date_m and date_m.group("end") and date_m.group("end").lower() in ("present", "current"))
        results.append({
            "company": company or (lines[0] if len(lines) > 1 else None),
            "position": position or lines[0],
            "start_date": date_m.group("start") if date_m else None,
            "end_date": date_m.group("end") if date_m else None,
            "is_current": is_current,
        })
    return results


def _extract_projects(text):
    section = _get_section(text, "projects") or ""
    results = []
    if not section:
        return results
    blocks = [b for b in re.split(r"\n\s*\n", section) if b.strip()]
    for block in blocks:
        lines = [l.strip() for l in block.splitlines() if l.strip()]
        if not lines:
            continue
        name = lines[0]
        tech_m = re.search(r"(Technologies?|Tech Stack|Tools)\s*[:\-]\s*(.+)", block, re.I)
        repo_m = GITHUB_RE.search(block)
        duration_m = DATE_RANGE_RE.search(block)
        results.append({
            "name": name,
            "technologies": tech_m.group(2) if tech_m else None,
            "description": " ".join(lines[1:])[:500] if len(lines) > 1 else None,
            "duration": f'{duration_m.group("start")} - {duration_m.group("end")}' if duration_m else None,
            "repo_link": repo_m.group(0) if repo_m else None,
        })
    return results


def _extract_certifications(text):
    section = _get_section(text, "certifications") or ""
    results = []
    if not section:
        return results
    for line in [l.strip() for l in section.splitlines() if l.strip()]:
        year_m = YEAR_RE.search(line)
        org_m = re.search(r"(?:from|by|-|–)\s*([A-Z][a-zA-Z&.,\s]+)$", line)
        results.append({
            "name": re.sub(r"\(?\d{4}\)?", "", line).strip(" -–"),
            "organization": org_m.group(1).strip() if org_m else None,
            "issue_date": year_m.group(0) if year_m else None,
            "expiry_date": None,
        })
    return results


def _extract_languages(text):
    section = _get_section(text, "languages") or ""
    if not section:
        return []
    candidates = re.split(r"[,;\n•|]", section)
    return [c.strip() for c in candidates if c.strip() and len(c.strip()) < 30]


def _total_experience_years(experience_list):
    total_months = 0
    now = datetime.utcnow()
    for exp in experience_list:
        start = _parse_loose_date(exp.get("start_date"))
        end = now if (exp.get("is_current") or not exp.get("end_date")) else _parse_loose_date(exp.get("end_date"))
        if start and end and end > start:
            total_months += (end.year - start.year) * 12 + (end.month - start.month)
    return round(max(total_months, 0) / 12, 1)


def _parse_loose_date(value):
    if not value:
        return None
    value = value.strip()
    if value.lower() in ("present", "current"):
        return datetime.utcnow()
    for fmt in ("%b %Y", "%B %Y", "%m/%Y", "%Y"):
        try:
            return datetime.strptime(value, fmt)
        except ValueError:
            continue
    year_m = YEAR_RE.search(value)
    if year_m:
        return datetime(int(year_m.group(0)), 1, 1)
    return None
