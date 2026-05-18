# Parser — PDF OCR Engine

Converts ServiceNow exam PDFs into structured JSON using:

- **pdf2image** — converts PDF pages to high-res images
- **pytesseract** — OCR text extraction (Tesseract backend)
- **OpenCV** — color detection to find the green "correct" answer

## How it Works

```
PDF File
   │
   ▼  pdf2image (DPI 200+)
Page Images (PNG)
   │
   ├──▶ OpenCV preprocessing
   │     • grayscale
   │     • adaptive threshold
   │     • denoise
   │
   ├──▶ pytesseract OCR
   │     • extracts raw text
   │     • detects bounding boxes for A/B/C/D labels
   │
   └──▶ Color detection
         • samples HSV values around each option label
         • finds highest green pixel density
         • marks that option as `correct: true`
```

## Expected PDF Layout

```
┌─────────────────────────────────────────┐
│  Question 1 of 60                       │
│                                         │
│  Which module is used to manage...?     │
│                                         │
│  A. Problem Management                  │
│  ┌───────────────────────────────────┐  │
│  │ B. Incident Management  ← GREEN   │  │
│  └───────────────────────────────────┘  │
│  C. Change Management                   │
│  D. Asset Management                    │
└─────────────────────────────────────────┘
```

The parser detects the green-highlighted row as the correct answer.

## Tips for Best OCR Results

| Situation | Recommendation |
|-----------|----------------|
| Scanned / photo PDF | Use `--dpi 300` or higher |
| Text-based PDF | `--dpi 200` is fine |
| Poor extraction | Try `--keep-raw` to inspect raw OCR |
| Wrong correct detection | Check green HSV thresholds in `detect_correct_option_by_color()` |

## Adjusting Color Thresholds

In `parser.py`, function `detect_correct_option_by_color`:

```python
lower_green = np.array([35, 40, 40])   # HSV lower bound
upper_green = np.array([85, 255, 255]) # HSV upper bound
```

If the "correct" highlight color in your PDF is different (teal, lime, etc.),
adjust these values. Use the OpenCV HSV color picker to find the right range.
