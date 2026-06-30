"""
Master skills dictionary used for extraction, classification and job matching.
Add custom skills here or load additional ones from the database `skills` table
via the Admin Panel -> Manage Skills Dictionary feature.
"""

CATEGORY_SKILLS = {
    "Software Engineer": ["java", "c++", "c#", "data structures", "algorithms", "system design", "git", "oop"],
    "Data Scientist": ["python", "pandas", "numpy", "machine learning", "statistics", "scikit-learn", "data visualization", "sql"],
    "AI Engineer": ["machine learning", "deep learning", "tensorflow", "pytorch", "nlp", "computer vision", "llm"],
    "Machine Learning Engineer": ["machine learning", "deep learning", "scikit-learn", "tensorflow", "pytorch", "mlops", "feature engineering"],
    "Frontend Developer": ["react", "angular", "vue", "javascript", "typescript", "html", "css", "tailwind css", "redux"],
    "Backend Developer": ["flask", "django", "node.js", "express", "rest api", "sql", "postgresql", "mongodb"],
    "Full Stack Developer": ["react", "node.js", "flask", "django", "javascript", "sql", "rest api", "html", "css"],
    "DevOps Engineer": ["docker", "kubernetes", "ci/cd", "jenkins", "aws", "azure", "gcp", "terraform", "linux", "ansible"],
    "UI/UX Designer": ["figma", "adobe xd", "sketch", "wireframing", "prototyping", "user research", "ui design", "ux design"],
    "QA Engineer": ["selenium", "manual testing", "automation testing", "test cases", "jira", "postman", "cypress"],
    "Cyber Security": ["penetration testing", "network security", "siem", "firewall", "owasp", "ethical hacking", "cryptography"],
    "Cloud Engineer": ["aws", "azure", "gcp", "cloud architecture", "terraform", "kubernetes", "cloudformation"],
}

TECHNICAL_SKILLS = sorted(set(
    [
        "python", "java", "c++", "c", "c#", "javascript", "typescript", "go", "rust", "php", "ruby", "kotlin", "swift",
        "sql", "nosql", "postgresql", "mysql", "mongodb", "redis", "sqlite", "oracle",
        "react", "angular", "vue", "next.js", "node.js", "express", "flask", "django", "fastapi", "spring boot",
        "html", "css", "tailwind css", "bootstrap", "sass", "redux", "graphql", "rest api",
        "machine learning", "deep learning", "nlp", "computer vision", "tensorflow", "pytorch", "keras",
        "scikit-learn", "pandas", "numpy", "data visualization", "statistics", "llm", "opencv",
        "docker", "kubernetes", "jenkins", "ci/cd", "terraform", "ansible", "git", "github", "gitlab",
        "aws", "azure", "gcp", "cloud computing", "cloudformation", "cloud architecture",
        "linux", "unix", "bash", "shell scripting", "networking", "selenium", "cypress", "junit", "pytest",
        "manual testing", "automation testing", "postman", "jira", "agile", "scrum",
        "figma", "adobe xd", "sketch", "wireframing", "prototyping", "ui design", "ux design", "user research",
        "penetration testing", "network security", "siem", "firewall", "owasp", "ethical hacking", "cryptography",
        "power bi", "tableau", "excel", "spark", "hadoop", "kafka", "airflow", "mlops", "feature engineering",
        "microservices", "system design", "data structures", "algorithms", "oop", "design patterns",
    ]
))

SOFT_SKILLS = sorted(set(
    [
        "communication", "leadership", "teamwork", "problem solving", "critical thinking", "time management",
        "adaptability", "creativity", "collaboration", "conflict resolution", "decision making",
        "emotional intelligence", "negotiation", "presentation skills", "mentoring", "project management",
    ]
))

ALL_SKILLS = TECHNICAL_SKILLS + SOFT_SKILLS

SECTION_HEADERS = {
    "experience": ["experience", "work experience", "professional experience", "employment history"],
    "education": ["education", "academic background", "qualification", "academic qualification"],
    "skills": ["skills", "technical skills", "core competencies", "key skills"],
    "projects": ["projects", "academic projects", "personal projects"],
    "certifications": ["certifications", "certificates", "licenses & certifications"],
    "summary": ["summary", "objective", "profile", "professional summary", "career objective"],
    "languages": ["languages", "language proficiency"],
}
