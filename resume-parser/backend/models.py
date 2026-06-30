from datetime import datetime, date
from werkzeug.security import generate_password_hash, check_password_hash
from extensions import db

# ---------------------------------------------------------------- Users ----
class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(180), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(30), nullable=False, default="recruiter")  # admin | recruiter | hr_manager
    reset_token = db.Column(db.String(255), nullable=True)
    reset_token_expires = db.Column(db.DateTime, nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "is_active": self.is_active,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


# --------------------------------------------------------------- Skills ----
class Skill(db.Model):
    __tablename__ = "skills"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), unique=True, nullable=False, index=True)
    category = db.Column(db.String(50), nullable=True)


candidate_skills = db.Table(
    "candidate_skills",
    db.Column("candidate_id", db.Integer, db.ForeignKey("candidates.id"), primary_key=True),
    db.Column("skill_id", db.Integer, db.ForeignKey("skills.id"), primary_key=True),
)


# ----------------------------------------------------------- Candidates ----
class Candidate(db.Model):
    __tablename__ = "candidates"

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(150))
    email = db.Column(db.String(180), index=True)
    phone = db.Column(db.String(40), index=True)
    address = db.Column(db.String(255))
    city = db.Column(db.String(100))
    dob = db.Column(db.String(40))
    gender = db.Column(db.String(20))
    nationality = db.Column(db.String(80))

    linkedin = db.Column(db.String(255))
    github = db.Column(db.String(255))
    portfolio = db.Column(db.String(255))
    website = db.Column(db.String(255))
    twitter = db.Column(db.String(255))

    resume_filename = db.Column(db.String(255))
    resume_path = db.Column(db.String(500))
    resume_text = db.Column(db.Text)

    category = db.Column(db.String(80))  # predicted job category
    total_experience_years = db.Column(db.Float, default=0)
    current_company = db.Column(db.String(150))

    resume_score = db.Column(db.Float, default=0)
    ats_score = db.Column(db.Float, default=0)
    ats_missing_keywords = db.Column(db.Text)  # comma separated
    ats_missing_sections = db.Column(db.Text)
    ats_recommendations = db.Column(db.Text)

    summary = db.Column(db.Text)
    status = db.Column(db.String(30), default="new")  # new | reviewed | shortlisted | rejected

    uploaded_by = db.Column(db.Integer, db.ForeignKey("users.id"))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    skills = db.relationship("Skill", secondary=candidate_skills, backref="candidates")
    education = db.relationship("Education", backref="candidate", cascade="all, delete-orphan")
    experience = db.relationship("Experience", backref="candidate", cascade="all, delete-orphan")
    projects = db.relationship("Project", backref="candidate", cascade="all, delete-orphan")
    certifications = db.relationship("Certification", backref="candidate", cascade="all, delete-orphan")
    languages = db.relationship("Language", backref="candidate", cascade="all, delete-orphan")

    def to_dict(self, detailed=False):
        data = {
            "id": self.id,
            "full_name": self.full_name,
            "email": self.email,
            "phone": self.phone,
            "city": self.city,
            "category": self.category,
            "total_experience_years": self.total_experience_years,
            "current_company": self.current_company,
            "resume_score": self.resume_score,
            "ats_score": self.ats_score,
            "status": self.status,
            "skills": [s.name for s in self.skills],
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }
        if detailed:
            data.update({
                "address": self.address,
                "dob": self.dob,
                "gender": self.gender,
                "nationality": self.nationality,
                "linkedin": self.linkedin,
                "github": self.github,
                "portfolio": self.portfolio,
                "website": self.website,
                "twitter": self.twitter,
                "resume_filename": self.resume_filename,
                "summary": self.summary,
                "ats_missing_keywords": (self.ats_missing_keywords or "").split(",") if self.ats_missing_keywords else [],
                "ats_missing_sections": (self.ats_missing_sections or "").split(",") if self.ats_missing_sections else [],
                "ats_recommendations": (self.ats_recommendations or "").split("|") if self.ats_recommendations else [],
                "education": [e.to_dict() for e in self.education],
                "experience": [e.to_dict() for e in self.experience],
                "projects": [p.to_dict() for p in self.projects],
                "certifications": [c.to_dict() for c in self.certifications],
                "languages": [l.name for l in self.languages],
            })
        return data


class Education(db.Model):
    __tablename__ = "education"
    id = db.Column(db.Integer, primary_key=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey("candidates.id"))
    degree = db.Column(db.String(150))
    branch = db.Column(db.String(150))
    college = db.Column(db.String(200))
    university = db.Column(db.String(200))
    percentage = db.Column(db.String(20))
    cgpa = db.Column(db.String(20))
    passing_year = db.Column(db.String(10))

    def to_dict(self):
        return {k: getattr(self, k) for k in
                ["id", "degree", "branch", "college", "university", "percentage", "cgpa", "passing_year"]}


class Experience(db.Model):
    __tablename__ = "experience"
    id = db.Column(db.Integer, primary_key=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey("candidates.id"))
    company = db.Column(db.String(200))
    position = db.Column(db.String(150))
    start_date = db.Column(db.String(40))
    end_date = db.Column(db.String(40))
    is_current = db.Column(db.Boolean, default=False)

    def to_dict(self):
        return {k: getattr(self, k) for k in
                ["id", "company", "position", "start_date", "end_date", "is_current"]}


class Project(db.Model):
    __tablename__ = "projects"
    id = db.Column(db.Integer, primary_key=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey("candidates.id"))
    name = db.Column(db.String(200))
    technologies = db.Column(db.String(255))
    description = db.Column(db.Text)
    duration = db.Column(db.String(80))
    repo_link = db.Column(db.String(255))

    def to_dict(self):
        return {k: getattr(self, k) for k in
                ["id", "name", "technologies", "description", "duration", "repo_link"]}


class Certification(db.Model):
    __tablename__ = "certifications"
    id = db.Column(db.Integer, primary_key=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey("candidates.id"))
    name = db.Column(db.String(200))
    organization = db.Column(db.String(200))
    issue_date = db.Column(db.String(40))
    expiry_date = db.Column(db.String(40))

    def to_dict(self):
        return {k: getattr(self, k) for k in
                ["id", "name", "organization", "issue_date", "expiry_date"]}


class Language(db.Model):
    __tablename__ = "languages"
    id = db.Column(db.Integer, primary_key=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey("candidates.id"))
    name = db.Column(db.String(80))


class JobDescription(db.Model):
    __tablename__ = "job_descriptions"
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200))
    description_text = db.Column(db.Text, nullable=False)
    created_by = db.Column(db.Integer, db.ForeignKey("users.id"))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class JobMatchResult(db.Model):
    __tablename__ = "job_match_results"
    id = db.Column(db.Integer, primary_key=True)
    job_id = db.Column(db.Integer, db.ForeignKey("job_descriptions.id"), nullable=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey("candidates.id"))
    match_percentage = db.Column(db.Float)
    matching_skills = db.Column(db.Text)
    missing_skills = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Upload(db.Model):
    __tablename__ = "uploads"
    id = db.Column(db.Integer, primary_key=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey("candidates.id"), nullable=True)
    filename = db.Column(db.String(255))
    status = db.Column(db.String(30), default="success")  # success | failed | duplicate
    error_message = db.Column(db.Text, nullable=True)
    uploaded_by = db.Column(db.Integer, db.ForeignKey("users.id"))
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)


class AuditLog(db.Model):
    __tablename__ = "audit_logs"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    action = db.Column(db.String(150))
    details = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
