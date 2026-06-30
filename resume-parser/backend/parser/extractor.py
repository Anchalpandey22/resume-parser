"""
Text extraction from PDF / DOC / DOCX resumes, with an OCR fallback for
scanned (image-based) PDFs.
"""
import os
import logging

logger = logging.getLogger(__name__)


def extract_text(filepath):
    ext = filepath.rsplit(".", 1)[-1].lower()
    if ext == "pdf":
        return _extract_pdf(filepath)
    if ext == "docx":
        return _extract_docx(filepath)
    if ext == "doc":
        return _extract_doc(filepath)
    raise ValueError(f"Unsupported file extension: {ext}")


def _extract_pdf(filepath):
    text = ""
    try:
        import pdfplumber
        with pdfplumber.open(filepath) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text() or ""
                text += page_text + "\n"
    except Exception as e:  # pragma: no cover
        logger.warning("pdfplumber failed (%s), trying PyMuPDF", e)

    if len(text.strip()) < 30:
        # Likely a scanned / image-based PDF -> fall back to PyMuPDF + OCR
        try:
            text = _extract_pdf_with_pymupdf(filepath)
        except Exception as e:  # pragma: no cover
            logger.warning("PyMuPDF extraction failed: %s", e)

    if len(text.strip()) < 30:
        try:
            text = _ocr_pdf(filepath)
        except Exception as e:  # pragma: no cover
            logger.warning("OCR extraction failed: %s", e)

    return text.strip()


def _extract_pdf_with_pymupdf(filepath):
    import fitz  # PyMuPDF
    text = ""
    doc = fitz.open(filepath)
    for page in doc:
        text += page.get_text() + "\n"
    doc.close()
    return text


def _ocr_pdf(filepath):
    """OCR fallback for scanned/image-based PDFs using PyMuPDF rasterization
    + pytesseract. Requires the `tesseract-ocr` system binary to be installed
    (see backend Dockerfile / README)."""
    import fitz
    import pytesseract
    from PIL import Image
    import io

    text = ""
    doc = fitz.open(filepath)
    for page in doc:
        pix = page.get_pixmap(dpi=200)
        img = Image.open(io.BytesIO(pix.tobytes("png")))
        text += pytesseract.image_to_string(img) + "\n"
    doc.close()
    return text


def _extract_docx(filepath):
    import docx
    document = docx.Document(filepath)
    parts = [p.text for p in document.paragraphs]
    for table in document.tables:
        for row in table.rows:
            for cell in row.cells:
                parts.append(cell.text)
    return "\n".join(parts).strip()


def _extract_doc(filepath):
    """
    Legacy .doc (binary MS Word) extraction. There is no pure-Python library
    that reliably parses .doc, so we try a couple of fallbacks. For full
    fidelity in production, install LibreOffice and convert via
    `soffice --headless --convert-to docx` before parsing.
    """
    try:
        import textract  # optional, not in requirements.txt by default
        return textract.process(filepath).decode("utf-8", errors="ignore")
    except Exception:
        pass

    # crude fallback: scan raw bytes for printable ASCII runs
    try:
        with open(filepath, "rb") as f:
            raw = f.read()
        text = raw.decode("latin-1", errors="ignore")
        import re
        printable = re.findall(r"[ -~]{4,}", text)
        return "\n".join(printable)
    except Exception as e:
        logger.error(".doc extraction failed completely: %s", e)
        return ""
