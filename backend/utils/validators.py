import os
from flask import current_app


def allowed_file(filename):
    if "." not in filename:
        return False
    ext = filename.rsplit(".", 1)[1].lower()
    return ext in current_app.config["ALLOWED_EXTENSIONS"]


def get_extension(filename):
    return filename.rsplit(".", 1)[1].lower() if "." in filename else ""


def validate_password_strength(password):
    if len(password) < 6:
        return False, "Password must be at least 6 characters long."
    return True, ""


def paginate_query(query, page=1, per_page=10):
    page = max(int(page or 1), 1)
    per_page = min(max(int(per_page or 10), 1), 100)
    total = query.count()
    items = query.offset((page - 1) * per_page).limit(per_page).all()
    return items, total, page, per_page
