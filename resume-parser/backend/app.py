import os
import logging

from flask import Flask, jsonify
from dotenv import load_dotenv

from config import config_by_name
from extensions import db, jwt, cors, migrate
from middleware.error_handlers import register_error_handlers

load_dotenv()


def create_app(env=None):
    env = env or os.environ.get("FLASK_ENV", "development")
    app = Flask(__name__)
    app.config.from_object(config_by_name.get(env, config_by_name["development"]))

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    db.init_app(app)
    jwt.init_app(app)
    migrate.init_app(app, db)
    cors.init_app(app, resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}})

    register_error_handlers(app)
    logging.basicConfig(level=logging.INFO)

    from routes.auth import auth_bp
    from routes.resume import resume_bp
    from routes.candidates import candidates_bp
    from routes.dashboard import dashboard_bp, analytics_bp
    from routes.job import job_bp
    from routes.export import export_bp
    from routes.admin import admin_bp

    for bp in (auth_bp, resume_bp, candidates_bp, dashboard_bp, analytics_bp, job_bp, export_bp, admin_bp):
        app.register_blueprint(bp)

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok", "service": "resume-parser-backend"})

    @app.cli.command("init-db")
    def init_db():
        """Create all tables directly from the SQLAlchemy models.

        This project ships without a generated Alembic migration history, so
        `flask db upgrade` has nothing to apply on a fresh database. Use this
        command instead to provision the schema on a fresh PostgreSQL/SQLite
        database (it's also called automatically by docker-compose).
        """
        db.create_all()
        print("Database tables created.")

    @app.cli.command("seed-skills")
    def seed_skills():
        """Seed the skills table from utils/skills_dict.py."""
        from models import Skill
        from utils.skills_dict import ALL_SKILLS
        added = 0
        for name in ALL_SKILLS:
            if not Skill.query.filter(db.func.lower(Skill.name) == name.lower()).first():
                db.session.add(Skill(name=name))
                added += 1
        db.session.commit()
        print(f"Seeded {added} new skills.")

    @app.cli.command("create-admin")
    def create_admin():
        """Create a default admin user (admin@resumeparser.com / Admin@123)."""
        from models import User
        if User.query.filter_by(email="admin@resumeparser.com").first():
            print("Admin already exists.")
            return
        admin = User(name="Admin", email="admin@resumeparser.com", role="admin")
        admin.set_password("Admin@123")
        db.session.add(admin)
        db.session.commit()
        print("Created admin user: admin@resumeparser.com / Admin@123")

    return app


app = create_app()

if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(host="0.0.0.0", port=5000, debug=app.config.get("DEBUG", False))
