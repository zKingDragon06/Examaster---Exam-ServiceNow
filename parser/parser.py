#!/usr/bin/env python3
"""
ServiceNow Exam PDF Parser
Converts PDF exam files into structured JSON using OCR + color detection.
"""

import os
import sys
import json
import re
import argparse
import logging
from pathlib import Path

import cv2
import numpy as np
import pytesseract
from pdf2image import convert_from_path
from PIL import Image

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.StreamHandler(sys.stdout)]
)
log = logging.getLogger(__name__)


# ─────────────────────────────────────────────
# COLOR DETECTION
# ─────────────────────────────────────────────

def is_greenish(bgr_color, tolerance=40):
    """Return True if a BGR color is in the 'correct answer' green range."""
    b, g, r = bgr_color
    return (
        g > 100
        and g > r + tolerance
        and g > b + tolerance
    )


def detect_correct_option_by_color(image_cv, option_boxes: dict) -> str | None:
    """
    Given the original CV2 image and bounding boxes for each option letter,
    returns the letter whose region has the highest green pixel density.
    """
    best_letter = None
    best_score = 0

    for letter, (x, y, w, h) in option_boxes.items():
        roi = image_cv[y:y+h, x:x+w]
        hsv = cv2.cvtColor(roi, cv2.COLOR_BGR2HSV)

        # Green range in HSV
        lower_green = np.array([35, 40, 40])
        upper_green = np.array([85, 255, 255])
        mask = cv2.inRange(hsv, lower_green, upper_green)
        score = cv2.countNonZero(mask)

        if score > best_score:
            best_score = score
            best_letter = letter

    # Only return if there's meaningful green presence
    return best_letter if best_score > 50 else None


# ─────────────────────────────────────────────
# TEXT EXTRACTION HELPERS
# ─────────────────────────────────────────────

OPTION_PATTERN = re.compile(
    r"^([A-E])[.\)]\s+(.*)",
    re.MULTILINE
)

QUESTION_NUMBER_PATTERN = re.compile(
    r"(?:Question|Q\.?)\s*(\d+)",
    re.IGNORECASE
)


def preprocess_image(pil_image: Image.Image) -> np.ndarray:
    """Convert PIL image → cleaned CV2 image for better OCR accuracy."""
    img = np.array(pil_image)
    img_bgr = cv2.cvtColor(img, cv2.COLOR_RGB2BGR)

    gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    # Adaptive threshold to handle uneven backgrounds
    thresh = cv2.adaptiveThreshold(
        gray, 255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY, 21, 10
    )
    denoised = cv2.fastNlMeansDenoising(thresh, h=10)
    return denoised, img_bgr


def run_ocr(processed_img: np.ndarray) -> str:
    """Run Tesseract OCR on a preprocessed image."""
    config = "--oem 3 --psm 6 -l eng"
    text = pytesseract.image_to_string(processed_img, config=config)
    return text.strip()


def find_option_bounding_boxes(pil_image: Image.Image) -> dict:
    """
    Use pytesseract image_to_data to locate bounding boxes for option labels (A, B, C, D, E).
    Returns dict: { 'A': (x, y, w, h), ... }
    """
    data = pytesseract.image_to_data(
        pil_image,
        output_type=pytesseract.Output.DICT,
        config="--oem 3 --psm 6"
    )
    boxes = {}
    for i, word in enumerate(data["text"]):
        cleaned = word.strip().rstrip(".)")
        if cleaned in ("A", "B", "C", "D", "E") and int(data["conf"][i]) > 30:
            x = data["left"][i]
            y = data["top"][i]
            w = data["width"][i]
            h = data["height"][i]
            # Expand box slightly to capture surrounding highlight color
            padding = 8
            boxes[cleaned] = (
                max(0, x - padding),
                max(0, y - padding),
                w + padding * 2,
                h + padding * 2,
            )
    return boxes


# ─────────────────────────────────────────────
# PARSING LOGIC
# ─────────────────────────────────────────────

def parse_question_text(raw_text: str) -> tuple[int | None, str, list[dict]]:
    """
    Extract question number, question body, and options from raw OCR text.
    Returns: (question_number, question_text, options_list)
    """
    lines = [l.strip() for l in raw_text.splitlines() if l.strip()]

    # ── Question number
    q_number = None
    for line in lines:
        m = QUESTION_NUMBER_PATTERN.search(line)
        if m:
            q_number = int(m.group(1))
            break

    # ── Split question body vs options
    question_lines = []
    options_raw = []
    in_options = False

    for line in lines:
        if OPTION_PATTERN.match(line):
            in_options = True
        if in_options:
            options_raw.append(line)
        else:
            question_lines.append(line)

    # Clean question text (remove "Question X of Y" prefixes)
    question_text = " ".join(question_lines)
    question_text = re.sub(r"Question\s+\d+\s+of\s+\d+", "", question_text, flags=re.IGNORECASE).strip()
    question_text = re.sub(r"\s{2,}", " ", question_text).strip()

    # ── Parse options
    options = []
    current_letter = None
    current_text_parts = []

    def flush_option():
        if current_letter:
            text = " ".join(current_text_parts).strip()
            options.append({"letter": current_letter, "text": text, "correct": False})

    for line in options_raw:
        m = OPTION_PATTERN.match(line)
        if m:
            flush_option()
            current_letter = m.group(1)
            current_text_parts = [m.group(2).strip()]
        elif current_letter:
            current_text_parts.append(line)

    flush_option()

    return q_number, question_text, options


def parse_page(pil_image: Image.Image, page_number: int) -> dict | None:
    """Full pipeline for a single PDF page."""
    log.info(f"  Processing page {page_number}...")

    processed, img_bgr = preprocess_image(pil_image)

    # OCR
    raw_text = run_ocr(processed)
    if not raw_text:
        log.warning(f"  Page {page_number}: no text extracted, skipping.")
        return None

    # Parse text
    q_number, question_text, options = parse_question_text(raw_text)

    if not question_text or len(options) < 2:
        log.warning(f"  Page {page_number}: couldn't extract question/options, skipping.")
        return None

    # Color detection for correct answer
    option_boxes = find_option_bounding_boxes(pil_image)
    correct_letter = detect_correct_option_by_color(img_bgr, option_boxes)

    # Fallback: look for OCR clues like ✓ or "(correct)"
    if not correct_letter:
        for opt in options:
            if re.search(r"✓|correct|✔", opt["text"], re.IGNORECASE):
                correct_letter = opt["letter"]
                opt["text"] = re.sub(r"✓|correct|✔", "", opt["text"], flags=re.IGNORECASE).strip()
                break

    # Mark correct option
    for opt in options:
        opt["correct"] = opt["letter"] == correct_letter

    return {
        "questionNumber": q_number if q_number is not None else page_number,
        "question": question_text,
        "options": options,
        "rawOcrText": raw_text,          # kept for debugging
        "correctDetected": correct_letter,
    }


# ─────────────────────────────────────────────
# MAIN PARSER
# ─────────────────────────────────────────────

def parse_pdf(pdf_path: str, exam_name: str, dpi: int = 200) -> list[dict]:
    """
    Main entry point.
    Converts PDF to images, runs OCR on each page, and returns structured list.
    """
    pdf_path = Path(pdf_path)
    if not pdf_path.exists():
        raise FileNotFoundError(f"PDF not found: {pdf_path}")

    log.info(f"Converting PDF to images (DPI={dpi})...")
    pages = convert_from_path(str(pdf_path), dpi=dpi)
    log.info(f"Total pages: {len(pages)}")

    results = []
    for i, page_img in enumerate(pages, start=1):
        parsed = parse_page(page_img, i)
        if parsed:
            parsed["exam"] = exam_name
            results.append(parsed)

    log.info(f"Parsed {len(results)}/{len(pages)} pages successfully.")
    return results


def export_json(questions: list[dict], output_path: str, strip_raw: bool = True):
    """Save parsed questions to a JSON file."""
    if strip_raw:
        for q in questions:
            q.pop("rawOcrText", None)

    with open(output_path, "w", encoding="utf-8") as f:
        json.dump(questions, f, indent=2, ensure_ascii=False)
    log.info(f"Exported {len(questions)} questions → {output_path}")


# ─────────────────────────────────────────────
# CLI
# ─────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(
        description="ServiceNow PDF Exam Parser — OCR + Color Detection"
    )
    parser.add_argument("pdf", help="Path to the exam PDF file")
    parser.add_argument("--exam", default="CSA", help="Exam code (e.g. CSA, CIS-ITSM)")
    parser.add_argument("--output", default="questions.json", help="Output JSON path")
    parser.add_argument("--dpi", type=int, default=200, help="PDF render DPI (higher = better OCR)")
    parser.add_argument("--keep-raw", action="store_true", help="Keep raw OCR text in output")
    args = parser.parse_args()

    questions = parse_pdf(args.pdf, args.exam, args.dpi)
    export_json(questions, args.output, strip_raw=not args.keep_raw)

    print(f"\n✅ Done! {len(questions)} questions saved to {args.output}")


if __name__ == "__main__":
    main()
