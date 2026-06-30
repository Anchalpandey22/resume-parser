import csv
import io

from flask import Blueprint, request, jsonify, send_file, make_response

from models import Candidate

export_bp = Blueprint("export", __name__, url_prefix="/api/export")

EXPORT_COLUMNS = ["id", "full_name", "email", "phone", "city", "category",
                   "total_experience_years", "resume_score", "ats_score", "status"]


def _filtered_candidates():
    name = request.args.get("name")
    query = Candidate.query
    if name:
        query = query.filter(Candidate.full_name.ilike(f"%{name}%"))
    return query.order_by(Candidate.created_at.desc()).all()


@export_bp.get("/csv")
def export_csv():
    candidates = _filtered_candidates()
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(EXPORT_COLUMNS)
    for c in candidates:
        d = c.to_dict()
        writer.writerow([d.get(col) for col in EXPORT_COLUMNS])

    response = make_response(buffer.getvalue())
    response.headers["Content-Disposition"] = "attachment; filename=candidates.csv"
    response.headers["Content-Type"] = "text/csv"
    return response


@export_bp.get("/excel")
def export_excel():
    try:
        import pandas as pd
    except ImportError:
        return jsonify({"error": "pandas/openpyxl not installed on the server."}), 500

    candidates = _filtered_candidates()
    rows = [{col: c.to_dict().get(col) for col in EXPORT_COLUMNS} for c in candidates]
    df = pd.DataFrame(rows, columns=EXPORT_COLUMNS)

    buffer = io.BytesIO()
    df.to_excel(buffer, index=False, engine="openpyxl")
    buffer.seek(0)
    return send_file(buffer, as_attachment=True, download_name="candidates.xlsx",
                      mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")


@export_bp.get("/pdf")
def export_pdf():
    try:
        from reportlab.lib import colors
        from reportlab.lib.pagesizes import landscape, A4
        from reportlab.platypus import SimpleDocTemplate, Table, TableStyle
    except ImportError:
        return jsonify({"error": "reportlab not installed on the server."}), 500

    candidates = _filtered_candidates()
    data = [EXPORT_COLUMNS] + [
        [str(c.to_dict().get(col, "") or "") for col in EXPORT_COLUMNS] for c in candidates
    ]

    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=landscape(A4))
    table = Table(data, repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#4F46E5")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTSIZE", (0, 0), (-1, -1), 7),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
    ]))
    doc.build([table])
    buffer.seek(0)
    return send_file(buffer, as_attachment=True, download_name="candidates.pdf", mimetype="application/pdf")
