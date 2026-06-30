-- PostgreSQL schema for the Automated Resume Parser.
-- This is generated/managed by SQLAlchemy + Flask-Migrate in normal operation
-- (see backend/migrations). This file is provided for reference and for
-- anyone who wants to provision the database by hand or inspect the model.

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(180) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'recruiter',
    reset_token VARCHAR(255),
    reset_token_expires TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skills (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS candidates (
    id SERIAL PRIMARY KEY,
    full_name VARCHAR(150),
    email VARCHAR(180),
    phone VARCHAR(40),
    address VARCHAR(255),
    city VARCHAR(100),
    dob VARCHAR(40),
    gender VARCHAR(20),
    nationality VARCHAR(80),
    linkedin VARCHAR(255),
    github VARCHAR(255),
    portfolio VARCHAR(255),
    website VARCHAR(255),
    twitter VARCHAR(255),
    resume_filename VARCHAR(255),
    resume_path VARCHAR(500),
    resume_text TEXT,
    category VARCHAR(80),
    total_experience_years FLOAT DEFAULT 0,
    current_company VARCHAR(150),
    resume_score FLOAT DEFAULT 0,
    ats_score FLOAT DEFAULT 0,
    ats_missing_keywords TEXT,
    ats_missing_sections TEXT,
    ats_recommendations TEXT,
    summary TEXT,
    status VARCHAR(30) DEFAULT 'new',
    uploaded_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_candidates_email ON candidates(email);
CREATE INDEX IF NOT EXISTS idx_candidates_phone ON candidates(phone);

CREATE TABLE IF NOT EXISTS candidate_skills (
    candidate_id INTEGER REFERENCES candidates(id) ON DELETE CASCADE,
    skill_id INTEGER REFERENCES skills(id) ON DELETE CASCADE,
    PRIMARY KEY (candidate_id, skill_id)
);

CREATE TABLE IF NOT EXISTS education (
    id SERIAL PRIMARY KEY,
    candidate_id INTEGER REFERENCES candidates(id) ON DELETE CASCADE,
    degree VARCHAR(150),
    branch VARCHAR(150),
    college VARCHAR(200),
    university VARCHAR(200),
    percentage VARCHAR(20),
    cgpa VARCHAR(20),
    passing_year VARCHAR(10)
);

CREATE TABLE IF NOT EXISTS experience (
    id SERIAL PRIMARY KEY,
    candidate_id INTEGER REFERENCES candidates(id) ON DELETE CASCADE,
    company VARCHAR(200),
    position VARCHAR(150),
    start_date VARCHAR(40),
    end_date VARCHAR(40),
    is_current BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS projects (
    id SERIAL PRIMARY KEY,
    candidate_id INTEGER REFERENCES candidates(id) ON DELETE CASCADE,
    name VARCHAR(200),
    technologies VARCHAR(255),
    description TEXT,
    duration VARCHAR(80),
    repo_link VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS certifications (
    id SERIAL PRIMARY KEY,
    candidate_id INTEGER REFERENCES candidates(id) ON DELETE CASCADE,
    name VARCHAR(200),
    organization VARCHAR(200),
    issue_date VARCHAR(40),
    expiry_date VARCHAR(40)
);

CREATE TABLE IF NOT EXISTS languages (
    id SERIAL PRIMARY KEY,
    candidate_id INTEGER REFERENCES candidates(id) ON DELETE CASCADE,
    name VARCHAR(80)
);

CREATE TABLE IF NOT EXISTS job_descriptions (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200),
    description_text TEXT NOT NULL,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS job_match_results (
    id SERIAL PRIMARY KEY,
    job_id INTEGER REFERENCES job_descriptions(id),
    candidate_id INTEGER REFERENCES candidates(id),
    match_percentage FLOAT,
    matching_skills TEXT,
    missing_skills TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS uploads (
    id SERIAL PRIMARY KEY,
    candidate_id INTEGER REFERENCES candidates(id),
    filename VARCHAR(255),
    status VARCHAR(30) DEFAULT 'success',
    error_message TEXT,
    uploaded_by INTEGER REFERENCES users(id),
    uploaded_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    action VARCHAR(150),
    details TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
