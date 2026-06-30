# Talenta — Automated Resume Parser

A full-stack resume parsing and candidate management platform. Recruiters upload resumes (PDF, DOC, DOCX); the backend extracts structured candidate data with NLP/regex heuristics, scores and classifies each resume, and a React dashboard lets you search, filter, compare against job descriptions, and export the results.

This README is honest about scope: it documents what's actually built and runnable today, plus exactly what was trimmed from a much larger original spec and why.

---

## What's included

**Backend** (Flask + SQLAlchemy + JWT)
- Full auth: register, login, logout, refresh tokens, forgot/reset password, role-based access (admin / recruiter / hr_manager)
- Resume upload (PDF/DOC/DOCX, drag-and-drop on the frontend, 10 MB limit, multi-file)
- Resume parsing: name, email, phone, city, LinkedIn/GitHub/portfolio links, skills, education, experience, projects, certifications, languages, total years of experience
- Resume scoring (0–100) and ATS compatibility scoring with missing-section/keyword recommendations
- Job-category classification (Software Engineer, Data Scientist, DevOps Engineer, etc.)
- Duplicate detection by email/phone/LinkedIn and fuzzy resume-text similarity
- Job description matching: paste a JD, get a ranked candidate list with matching/missing skills
- Dashboard + analytics endpoints (skills distribution, experience bands, education distribution, upload trend, top companies/colleges, candidate locations)
- CSV / Excel / PDF export of the candidate list
- Admin panel APIs: manage users, reset passwords, manage the skills dictionary, view upload logs and audit logs
- OCR fallback for scanned/image-based PDFs (via PyMuPDF + Tesseract), used automatically when normal text extraction comes back empty

**Frontend** (React 18 + Vite + Tailwind v4)
- Landing page, login/register/forgot-password/reset-password
- Dashboard with Recharts (upload trend, experience distribution, skills, education, recent uploads)
- Drag-and-drop multi-file upload with per-file status and progress
- Candidate list with search, filters (skill/degree/city/min experience), pagination, CSV/Excel/PDF export
- Candidate detail page: contact info, circular resume/ATS score gauges, skills, education, experience, projects, certifications, languages, inline edit, delete, resume download
- Analytics page (category distribution, top companies, top colleges, candidate locations)
- Job matching page: paste a JD, see a ranked list with match %, matching/missing skills
- Admin panel: users, skills dictionary, upload logs, audit logs
- Settings page, dark/light theme toggle, toast notifications, protected routes

**Infra**
- Docker Compose: PostgreSQL, Redis, Flask backend (Gunicorn), Nginx-served React frontend
- Works without Docker too, using SQLite and the Vite dev server
- Postman collection covering every endpoint
- Sample resumes (3 DOCX files) and a sample job description for testing

---

## What was deliberately trimmed, and why

The original spec asked for an extremely large surface area (Celery/Redis background task queue actually doing work, the full `en_core_web_lg` spaCy model, NLTK, full Marshmallow schemas for every model, Alembic migration history, RapidFuzz-powered duplicate detection — this last one **is** included). To keep this "clone the zip and run it" rather than "spend an afternoon debugging a 3GB Docker build," the following choices were made:

- **spaCy model**: the parser tries `en_core_web_lg`, then `en_core_web_sm`, then falls back to a regex/heuristic name extractor if neither is installed. None of the spaCy models are pinned in `requirements.txt` by default — install one yourself (`python -m spacy download en_core_web_sm`, ~13 MB) if you want NER-based name detection; the app works fine without it.
- **Celery + background task queue**: resume parsing runs synchronously in the request (it takes well under a second per resume with the regex/heuristic pipeline), so a task queue would add operational complexity without a real workload to justify it. Redis is still wired into `docker-compose.yml` for future use (caching, rate limiting, a real Celery queue) but nothing currently depends on it being up.
- **NLTK**: not used. The regex + section-header heuristic approach in `parser/resume_parser.py` covers the required fields without the NLTK corpus download step.
- **Database migrations**: there's no generated Alembic migration history. Flask-Migrate is installed and wired up so you *can* run `flask db init && flask db migrate` if you want one, but out of the box the app provisions its schema with a `flask init-db` command (`db.create_all()`), which is simpler for a first run and is what `docker-compose.yml` calls automatically.
- **DOC (legacy binary) parsing**: there's no reliable pure-Python `.doc` parser. The app tries `textract` if it's installed, then falls back to a crude raw-byte text scrape. For full fidelity, convert `.doc` to `.docx` first (e.g., with LibreOffice: `soffice --headless --convert-to docx file.doc`).
- **OCR**: implemented and wired in, but requires the `tesseract-ocr` system binary. It's installed automatically in the Docker image; for local (non-Docker) use, install Tesseract yourself (see below) or skip OCR — clean-text PDFs and DOCX files work without it.
- **"Session timeout" / token blocklisting on logout**: JWT logout here is stateless (the client discards the token) rather than backed by a Redis blocklist, since that requires the Celery/Redis layer being live. The comment in `routes/auth.py` notes exactly where to add it.

Everything else in the original feature list — auth, parsing, scoring, ATS analysis, job matching, duplicate detection, classification, dashboard/analytics, search/filter/export, and the admin panel — is implemented and working end-to-end, verified against the real backend (not mocked).

---

## Project structure

```
resume-parser/
├── backend/                 Flask REST API
│   ├── app.py                Application factory, CLI commands
│   ├── config.py              Environment-driven configuration
│   ├── extensions.py          Shared Flask extension instances
│   ├── models.py              SQLAlchemy models (Users, Candidates, Skills, …)
│   ├── routes/                Blueprints: auth, resume, candidates, dashboard, job, export, admin
│   ├── parser/                Text extraction (PDF/DOC/DOCX + OCR) and field-level parsing
│   ├── ai/                    Scoring, classification, duplicate detection, JD matching
│   ├── middleware/             Error handlers
│   ├── utils/                  Skills dictionary, validators
│   ├── uploads/                 Uploaded resume files (gitignored, kept via .gitkeep)
│   ├── tests/                   Pytest smoke tests
│   ├── requirements.txt
│   └── .env.example
├── frontend/                  React 18 + Vite + Tailwind CSS v4
│   ├── src/
│   │   ├── pages/               All route-level pages
│   │   ├── components/          Shared UI (buttons, cards, layout)
│   │   ├── context/              Auth + theme React context
│   │   ├── hooks/                 React Query data hooks
│   │   ├── layouts/               App shell (sidebar nav)
│   │   └── services/              Axios client with token refresh
│   └── .env.example
├── database/
│   ├── schema.sql              Reference PostgreSQL DDL
│   └── seed.sql                 Optional seed data
├── postman/
│   └── Resume_Parser_API.postman_collection.json
├── sample_data/
│   ├── resumes/                  3 sample DOCX resumes
│   └── sample_job_description.txt
├── docker-compose.yml
└── README.md
```

---

## Option A: Run with Docker (recommended)

Requires Docker and Docker Compose.

```bash
cd resume-parser
docker compose up --build
```

This starts:
- PostgreSQL on `localhost:5432`
- Redis on `localhost:6379`
- Backend API on `http://localhost:5000`
- Frontend on `http://localhost:5173`

The backend container automatically creates tables, seeds the skills dictionary, and creates a default admin user (`admin@resumeparser.com` / `Admin@123`) on first start.

To change secrets, set `SECRET_KEY` and `JWT_SECRET_KEY` as environment variables before running `docker compose up` (or put them in a `.env` file next to `docker-compose.yml` — Compose reads it automatically).

---

## Option B: Run locally without Docker

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env             # uses SQLite by default — no Postgres needed
flask init-db                    # create tables
flask seed-skills                # seed the skills dictionary
flask create-admin                # creates admin@resumeparser.com / Admin@123

python app.py                     # runs on http://localhost:5000
```

Optional (better name detection): `python -m spacy download en_core_web_sm`

Optional (OCR for scanned PDFs): install the Tesseract binary —
`apt install tesseract-ocr` (Ubuntu/Debian), `brew install tesseract` (macOS), or the [Windows installer](https://github.com/UB-Mannheim/tesseract/wiki).

To use PostgreSQL instead of SQLite, set `DATABASE_URL` in `.env` to e.g. `postgresql://user:pass@localhost:5432/resume_parser` and re-run `flask init-db`.

### Frontend

```bash
cd frontend
npm install
cp .env.example .env              # points at http://localhost:5000/api by default
npm run dev                        # runs on http://localhost:5173
```

Open `http://localhost:5173`, sign in with `admin@resumeparser.com` / `Admin@123` (or register a new account), and upload a resume from `sample_data/resumes/`.

---

## Running tests

```bash
cd backend
source venv/bin/activate
pip install pytest
pytest
```

`tests/test_basic.py` covers registration/login, resume upload + parsing, and the candidate list endpoint against an in-memory SQLite database.

---

## API reference

See the Postman collection at `postman/Resume_Parser_API.postman_collection.json` — import it, set the `base_url` variable, run **Login**, and every other request will use the saved token automatically.

Core endpoints:

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Get access + refresh tokens |
| POST | `/api/auth/refresh` | Refresh an access token |
| POST | `/api/auth/forgot-password` | Request a reset token |
| POST | `/api/auth/reset-password` | Reset password with a token |
| POST | `/api/resume/upload` | Upload one or more resumes (`multipart/form-data`, field `resumes`) |
| GET | `/api/candidates` | List/search/filter candidates (paginated) |
| GET | `/api/candidates/{id}` | Candidate detail |
| PUT | `/api/candidates/{id}` | Update candidate fields |
| DELETE | `/api/candidates/{id}` | Delete a candidate |
| GET | `/api/candidates/{id}/resume` | Download/view the original resume file |
| POST | `/api/job/match` | Rank candidates against a pasted job description |
| GET | `/api/dashboard` | Dashboard summary + chart data |
| GET | `/api/analytics` | Deeper analytics (top companies, colleges, locations) |
| GET | `/api/export/csv` `/excel` `/pdf` | Export the candidate list |
| GET/POST/DELETE | `/api/admin/*` | Admin-only: users, skills dictionary, logs |

---

## Notes on the parsing approach

Resume parsing uses a hybrid of regex/heuristics (emails, phone numbers, LinkedIn/GitHub links, section detection via common header keywords, date ranges) plus optional spaCy NER for name detection. This is deliberately not a heavyweight ML pipeline — it's fast, has no GPU requirement, and degrades gracefully when optional models aren't installed, while still covering every field in the spec. Real-world resumes vary enormously in formatting, so treat extracted fields as a strong first pass that a recruiter can review and correct on the candidate detail page, not as ground truth.
#   r e s u m e - p a r s e r  
 