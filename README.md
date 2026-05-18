# 🎯 ServiceNow Exam Simulator

A **local, offline-first** exam simulator for ServiceNow certifications (CSA, CAD, CIS-ITSM, etc.)  
Built with Python OCR + Node.js + React + SQLite.

---

## 📁 Project Structure

```
servicenow-simulator/
├── parser/              # Python OCR engine
│   ├── parser.py        # Main PDF → JSON converter
│   ├── requirements.txt # Python dependencies
│   └── sample_questions.json  # Sample CSA questions (no PDF needed)
│
├── backend/             # Node.js REST API
│   ├── src/
│   │   ├── server.js
│   │   ├── routes/api.js
│   │   ├── controllers/
│   │   └── db/          # SQLite schema + seed script
│   └── package.json
│
└── frontend/            # React + Vite + Tailwind
    ├── src/
    │   ├── pages/       # HomePage, ExamPage, ReviewPage, ResultsPage, HistoryPage
    │   ├── components/  # ExamHeader, QuestionPanel, Sidebar
    │   ├── store/       # Zustand state management
    │   ├── hooks/       # useTimer
    │   └── utils/       # API client
    └── package.json
```

---

## 🚀 Quick Start

### 1. Backend

```bash
cd backend
npm install
npm run seed          # loads sample questions into SQLite
npm run dev           # starts API on http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev           # starts app on http://localhost:5173
```

Open **http://localhost:5173** — done!

---

## 🔬 Parser (OCR) Setup

### System Requirements

```bash
# macOS
brew install tesseract poppler

# Ubuntu/Debian
sudo apt install tesseract-ocr poppler-utils

# Windows — install via choco
choco install tesseract poppler
```

### Python Setup

```bash
cd parser
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### Running the Parser

```bash
# Parse a single PDF
python parser.py /path/to/exam.pdf --exam CSA --output questions.json

# Options
python parser.py exam.pdf \
  --exam CIS_ITSM \      # Exam code
  --dpi 250 \            # Higher = better OCR (default: 200)
  --output out.json \    # Output path
  --keep-raw             # Keep raw OCR text for debugging

# Then seed the database with the result
cd ../backend
node src/db/seed.js ../parser/questions.json
```

---

## 🌐 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/exams` | List all available exams |
| GET | `/api/questions?exam=CSA&shuffle=true&limit=20` | Get questions |
| GET | `/api/questions/:id` | Get single question |
| POST | `/api/import` | Import JSON questions array |
| POST | `/api/attempts` | Start an exam attempt |
| POST | `/api/attempts/:id/submit` | Submit answers + get results |
| GET | `/api/attempts/:id` | Get attempt details |
| GET | `/api/results` | Get result history |

---

## 📤 Importing Your Own Questions

### Option A: Via Parser (PDF)

```bash
python parser/parser.py your_exam.pdf --exam CSA --output q.json
cd backend && node src/db/seed.js ../parser/q.json
```

### Option B: Via API (JSON)

```bash
curl -X POST http://localhost:3001/api/import \
  -H "Content-Type: application/json" \
  -d '{ "questions": [ ... ] }'
```

### Question JSON Format

```json
[
  {
    "exam": "CSA",
    "questionNumber": 1,
    "question": "Which module is used to manage incidents?",
    "options": [
      { "letter": "A", "text": "Problem Management", "correct": false },
      { "letter": "B", "text": "Incident Management", "correct": true },
      { "letter": "C", "text": "Change Management", "correct": false },
      { "letter": "D", "text": "Asset Management", "correct": false }
    ]
  }
]
```

---

## 🎨 Features

- ✅ **OCR Parser** — PDF → structured JSON via pytesseract + color detection
- ✅ **Exam Mode** — Timed exam with sidebar navigation
- ✅ **Flag for Review** — Mark questions to revisit
- ✅ **Auto-submit** on timer expiration
- ✅ **Instant Results** — Score ring, pass/fail badge
- ✅ **Answer Review** — See correct answers per question
- ✅ **History** — All past results with stats
- ✅ **Dark theme** — Professional exam aesthetic
- ✅ **Local SQLite** — No cloud, fully offline

---

## 🔧 Troubleshooting

**Backend won't start:**
- Check Node.js ≥ 18: `node --version`
- Run `npm run seed` first

**No exams showing in frontend:**
- Make sure backend is running on port 3001
- Run `npm run seed` in the backend folder

**OCR quality is poor:**
- Increase DPI: `--dpi 300`
- Ensure Tesseract is installed: `tesseract --version`
- PDF text layer vs scanned — try `--dpi 350` for scanned docs

---

## 🚀 Future Improvements

- [ ] Multi-language support (pt-BR)
- [ ] PDF drag-and-drop import in UI
- [ ] Spaced repetition algorithm
- [ ] Performance analytics per topic
- [ ] Export results to PDF
- [ ] Question bank editor UI
- [ ] Docker compose for one-command startup
