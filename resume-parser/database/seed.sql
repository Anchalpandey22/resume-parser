-- Optional seed data. The application also seeds skills and an admin user
-- automatically via `flask seed-skills` and `flask create-admin` (see README).

INSERT INTO skills (name, category) VALUES
    ('python', 'technical'), ('java', 'technical'), ('react', 'technical'),
    ('flask', 'technical'), ('django', 'technical'), ('docker', 'technical'),
    ('kubernetes', 'technical'), ('aws', 'technical'), ('sql', 'technical'),
    ('machine learning', 'technical'), ('communication', 'soft'), ('leadership', 'soft')
ON CONFLICT (name) DO NOTHING;

-- Default admin user: admin@resumeparser.com / Admin@123
-- (password hash below corresponds to that password using Werkzeug's
-- pbkdf2:sha256 hasher; prefer running `flask create-admin` instead, which
-- generates this safely without copying a static hash between environments.)
