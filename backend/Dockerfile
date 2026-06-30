FROM python:3.12-slim

WORKDIR /app

# System deps: tesseract-ocr for scanned-resume OCR, libgl for some image libs,
# build-essential for any packages needing compilation.
RUN apt-get update && apt-get install -y --no-install-recommends \
    tesseract-ocr \
    build-essential \
    libpq-dev \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Optional: download the small spaCy English model for better name detection.
# This is best-effort; the app degrades gracefully if it's skipped or fails.
RUN python -m spacy download en_core_web_sm || true

COPY . .

RUN mkdir -p /app/uploads

EXPOSE 5000

CMD ["gunicorn", "--bind", "0.0.0.0:5000", "--workers", "3", "--timeout", "120", "wsgi:app"]
