# PuneCare AI — Health Report Analyzer & Pune Hospital Finder

**PuneCare AI** is a browser-based health report analyzer that reads medical PDFs, lab report photos, or entered symptoms, summarizes findings in plain English or Marathi, tracks biomarker trends over time, and recommends matching specialist hospitals in **Pune** sorted by specialty, schemes, and distance.

> **Zero-Setup & Zero-Backend:** Runs completely inside your web browser from a single HTML file (`public/index.html`)—no terminal, server, or API key required for core features.

---

## Key Features

### 1. Report Reading & OCR (100% Client-Side)
* **Multi-Format Upload:** Supports digital PDFs, scanned/broken-font PDFs, multi-page lab photos (JPG/PNG/WebP), `.txt` files, and direct **mobile camera capture**.
* **Automatic Visual OCR Fallback:** Uses `PDF.js` for selectable PDF text and automatically switches to high-contrast `<canvas>` upscaling + `Tesseract.js` OCR if a PDF is scanned or uses non-standard fonts.
* **No-PDF Symptom Triage:** Includes one-tap symptom chips for quick specialist & hospital matching even without a lab report.

### 2. Clinical & Lab Extraction
* **Patient & Clinical Profile:** Extracts Patient Name, Age/Sex, Report Date, Doctor/Lab name, Symptoms, Diseases/Impressions, and Medications.
* **Smart Biomarker Parser:** Evaluates 20+ common tests (Diabetes, Lipids, Troponin, Kidney LFT/KFT, Thyroid, CBC) plus a generic line-by-line parser supporting `min - max`, `< max`, and `> min` reference ranges.
* **Flagged-Only Filter:** Shows `Total • Normal • Flagged` counts with a toggle to isolate out-of-range parameters on long reports.
* **Indian Diet, Prep & Medicine Notes:** Suggests practical lifestyle/dietary notes, repeat-test prep reminders (e.g., fasting hours), and medication-to-lab insights (Metformin, Atorvastatin, Telmisartan, etc.).
* **Optional AI Mode:** Users can optionally paste a Google Gemini API key (stored only in `sessionStorage`, with auto-masking of names/phones/emails) to analyze complex handwritten or unstructured notes via Gemini 2.5 Flash.

### 3. Accessibility, Sharing & Trend Tracking
* **English & Marathi (`मराठी`) Toggle:** Instant bilingual summaries, urgency alerts, and doctor-visit questions.
* **Voice Read-Aloud:** Built-in browser Text-to-Speech (`speechSynthesis`) reads the summary aloud in English or Marathi.
* **Senior-Friendly Large Text (`Aa+`):** Boosts typography size for easier reading.
* **Doctor Brief & Sharing:** Print/Save a clean 1-page **Doctor PDF** (`@media print`) or share a concise summary in 1 tap via **WhatsApp**.
* **Private Trend History:** Saves past readings in `localStorage` and plots multi-report biomarker trends using `Chart.js`, with `.json` backup export and restore.

### 4. Pune Hospital Matcher & Emergency Strip
* **14 Curated Pune Hospitals:** Covers Government (Sassoon General Hospital), Charitable Trust (Deenanath Mangeshkar, KEM Pune), and Private Multi-Speciality centers (Ruby Hall Clinic, Sahyadri, Sancheti, Jehangir, Apollo Swargate, Galaxy Care, Manipal Baner & Kharadi, AIMS Aundh, Noble Hadapsar, Aditya Birla PCMC).
* **Proximity & Interactive Map:** Sort hospitals by **GPS location** or Pune locality (Haversine distance) and view clickable pins on an interactive **Leaflet (OpenStreetMap)** map.
* **Cost & Scheme Filters:** Filter by **Charitable / Govt** care and **CGHS / MJPJAY / PM-JAY** schemes, with OPD fee-tier badges.
* **24/7 Pune Emergency Strip:** Quick-dial links for `108` Ambulance, `112` Emergency, Sassoon Casualty, Jankalyan Blood Bank, and Deenanath Blood Bank.

---

## Quick Start (No Terminal / No Installation)

1. Download or clone the repository.
2. Open `public/index.html` directly in Chrome, Edge, or Safari.
3. Click any **Sample Report** button, upload a PDF/photo, or tap symptoms—then click **Analyze Report & Find Hospitals**.

---

## Deploying Live (Recommended for GPS & Mobile Camera)

Browsers restrict `navigator.geolocation` (GPS) on local `file://` URLs. To enable GPS sorting and mobile camera capture over `https://`:

* **Option 1 — Netlify Drop:** Rename `public/index.html` to `index.html` inside a folder and drag-and-drop it onto Netlify Drop.
* **Option 2 — GitHub Pages:** Push the files to a GitHub repository (make sure `index.html` is in the root or `/docs` folder) and enable **Settings → Pages**.

---

## Project Structure

```text
punecare-report-analyzer/
├── public/
│   └── index.html      # Complete single-file application (UI, OCR, analyzer, map, trends)
├── package.json        # Optional Node metadata (if adding a backend later)
└── README.md           # Project documentation