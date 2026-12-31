# SmartReel AI

An AI-powered organizer for the Instagram reels you've saved. Upload the video files from your laptop and a real AI vision model (OpenAI **CLIP**, running locally and free) watches each reel, categorizes it, and explains **what you actually gain from watching it**.

> No Instagram scraping. You upload your own video files; everything runs locally and for free.

---

## Setup from scratch (beginner-friendly)

Follow these steps once, in order. You need **Python 3.10 or newer** ([download](https://www.python.org/downloads/) — on Windows, check **"Add Python to PATH"** during install) and **Node.js 18+** ([download](https://nodejs.org/)).

### Step 1 — Start the backend (Python)

Open the project folder in VS Code, then open a terminal: **Terminal → New Terminal**.

**Windows (easiest):** double-click `start-backend.bat` in File Explorer, or run in the terminal:

```bat
start-backend.bat
```

**Windows / macOS / Linux (manual, works everywhere):**

```bash
# 1. Create a private Python environment for this project (one time)
python -m venv venv

# 2. Activate it
# Windows (Command Prompt / PowerShell):
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

# 3. Install the Python packages (one time, a few minutes)
pip install -r requirements.txt
pip install torch torchvision

# 4. Start the backend
python -m uvicorn backend.main:app --port 8000
```

> **Windows tip:** if `python` is not found, try `py -m venv venv` instead.

**Verify the backend is working:** open <http://localhost:8000/api/health> in your browser. You should see `{"ok": true, ...}`. You should also see a small SmartReel welcome page at <http://localhost:8000> if you have built the frontend (Step 2).

Keep this terminal window **open** — closing it stops the app.

### Step 2 — Start the frontend (in a second terminal)

Open a **second** terminal in VS Code (**Terminal → New Terminal**, click the `+`), then:

```bash
npm install
npm run dev
```

Open the printed address (usually <http://localhost:5173>). The frontend talks to the backend automatically — no URL configuration needed.

### Step 3 — Use it

Drag and drop one or more MP4/MOV reels onto the upload page. The first upload downloads the CLIP model (~600 MB) once; after that everything runs offline.

---

## Troubleshooting

**"The Python backend is not running" / proxy ECONNREFUSED in the terminal**
The backend isn't started, or it crashed. Do Step 1 again and check the terminal for errors. Confirm <http://localhost:8000/api/health> responds. If the health check works but the app still fails, make sure the frontend is running from Step 2 and refresh the page.

**`pip install` fails on `torch`**
`torch` is the largest package. Install it on its own line (`pip install torch torchvision`) so pip picks the right build for your system. On Windows with an older Python, make sure you're on Python 3.10–3.12.

**`python` is not recognized (Windows)**
Python wasn't added to PATH. Re-run the installer, choose **Customize installation → Add Python to PATH**, or use `py` instead of `python`.

**Port 8000 already in use**
Another program owns port 8000. Start the backend on a different port (`python -m uvicorn backend.main:app --port 8001`) and set `VITE_API_URL=http://localhost:8001` in a `.env` file next to `package.json`, then restart `npm run dev`.

**Upload fails with "Failed to process video"**
The video file may be corrupt or use a codec OpenCV can't decode (very rare for MP4/MOV). Try another file. The backend terminal shows the exact reason.

**A video was categorized wrong**
Open it and click **"Wrong category? Correct it"** — your correction is saved and the reel moves to the right collection.

---

## What it does

1. **Simple upload** — drag and drop one or more MP4/MOV reels. Thumbnails are generated automatically and each file's processing status is shown.
2. **Real AI recognition** — OpenCV samples key frames from each video and CLIP (a pretrained vision-language model) classifies them into: Education, Coding & Technology, Fitness & Gym, Dance, Motivation, Cooking, Entertainment, or Other, with a genuine confidence score. Predictions are never faked.
3. **AI benefit analysis** — for every reel the AI explains:
   - What the reel is about
   - What you can learn from watching it
   - What practical benefit you gain
   - Whether it's useful for learning, fitness, creativity, entertainment, or motivation
   - A short 2–3 line summary and one suggested action or takeaway
4. **Smart organization** — category-wise collections, search by topic or keyword, category filters, in-browser playback, and one-click correction when the AI gets it wrong. Everything is stored persistently in SQLite.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite + Tailwind CSS |
| Backend | Python FastAPI + Uvicorn |
| Video processing | OpenCV (`opencv-python-headless`) |
| AI model | CLIP ViT-B/32 via Hugging Face Transformers (free, runs locally) |
| Database | SQLite (standard library, zero setup) |

## Project structure

```
smartreel-ai/
├── backend/
│   ├── main.py           # FastAPI app: health, multi-upload, list, correct, delete
│   ├── classifier.py     # CLIP zero-shot classification + benefit analysis
│   ├── video_utils.py    # OpenCV frame extraction + thumbnail generation
│   ├── database.py       # SQLite schema + automatic migrations
│   └── config.py         # Categories, prompts, benefit knowledge, paths
├── src/                  # React frontend (dashboard, upload, gallery, modal)
├── start-backend.bat     # One-click backend start (Windows)
├── start-backend.sh      # One-click backend start (macOS / Linux)
├── requirements.txt
└── README.md
```

## API reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Liveness check — returns `{ok: true}` |
| `GET` | `/api/videos?category=&search=` | List reels, optionally filtered |
| `GET` | `/api/videos/{id}` | Single reel with scores + benefit analysis |
| `POST` | `/api/upload` | Upload + analyze one or more videos (multipart `files`) |
| `PATCH` | `/api/videos/{id}` | `{ "category": "Cooking" }` — human correction |
| `DELETE` | `/api/videos/{id}` | Delete video, thumbnail, and metadata |
| `GET` | `/api/video/{id}/file` | Stream the video file |
| `GET` | `/api/thumbnail/{id}` | Thumbnail image |

## How the AI works

1. OpenCV opens the video and samples up to 6 evenly-spaced frames.
2. Each frame is run through CLIP twice: once against the 8 category descriptions, once against content-signal probes (text on screen, instructor present, physical activity, food present, indoor setting).
3. Frame probabilities are averaged into the final category distribution; the top category becomes the prediction and its averaged probability the confidence.
4. The benefit analysis is written from the observed signals (what the model actually saw) plus a per-category knowledge base — so every statement is grounded in the real model output.

This is genuine zero-shot classification: the model was never fine-tuned on these categories, it reasons about the video content at prediction time.

## Notes

- Uploaded videos and the SQLite database (`smartreel.db`) stay on your machine.
- Max upload size is 200 MB per file (configurable in `backend/config.py`).
- Upgrading from an older version? The database migrates itself — the new columns are added automatically on first start.
- `npm run build` creates a production frontend in `dist/`; the backend then serves it automatically at `http://localhost:8000` so you only need one terminal.
- If predictions feel off for your content, edit `CATEGORY_PROMPTS` in `backend/config.py` — better text descriptions directly improve accuracy.
