import json
import traceback
import uuid
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from .classifier import build_benefit_analysis, classify_frames
from .config import (
    ALLOWED_EXTENSIONS,
    CATEGORIES,
    MAX_UPLOAD_BYTES,
    PROJECT_ROOT,
    THUMBNAIL_DIR,
    UPLOAD_DIR,
)
from .database import get_connection, init_db
from .video_utils import extract_frames, probe_video, save_thumbnail

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
THUMBNAIL_DIR.mkdir(parents=True, exist_ok=True)

DIST_DIR = PROJECT_ROOT / "dist"

app = FastAPI(title="SmartReel AI", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    init_db()


@app.get("/api/health")
def health():
    """Liveness check the frontend uses to detect a running backend."""
    return {"ok": True, "version": app.version}


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    """Return the real cause instead of an empty 500, and log a full traceback."""
    traceback.print_exc()
    return JSONResponse(
        status_code=500,
        content={"detail": f"Server error: {exc}"},
    )


@app.get("/api/categories")
def list_categories():
    return {"categories": CATEGORIES}


@app.get("/api/videos")
def list_videos(category: str | None = None, search: str | None = None):
    connection = get_connection()
    try:
        query = "SELECT * FROM videos WHERE 1=1"
        params: list = []
        if category and category != "All":
            query += " AND (category = ? OR user_category = ?)"
            params.extend([category, category])
        if search:
            query += " AND (original_name LIKE ? OR summary LIKE ? OR benefit_about LIKE ? OR benefit_learn LIKE ? OR category LIKE ? OR user_category LIKE ?)"
            like = f"%{search}%"
            params.extend([like, like, like, like, like, like])
        query += " ORDER BY datetime(created_at) DESC"
        rows = connection.execute(query, params).fetchall()
        return {"videos": [_row_to_video(row) for row in rows]}
    finally:
        connection.close()


@app.get("/api/videos/{video_id}")
def get_video(video_id: str):
    connection = get_connection()
    try:
        row = connection.execute("SELECT * FROM videos WHERE id = ?", (video_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Video not found")
        return _row_to_video(row)
    finally:
        connection.close()


@app.post("/api/upload")
def upload_video(files: list[UploadFile] = File(...)):
    """Upload one or more videos; each is analyzed by the AI and stored."""
    results = []
    errors = []
    for file in files:
        try:
            results.append(_process_single(file))
        except HTTPException as exc:
            errors.append({"file": file.filename, "detail": exc.detail})
        except Exception as exc:
            errors.append({"file": file.filename, "detail": str(exc)})
    return {"videos": results, "errors": errors}


def _process_single(file: UploadFile) -> dict:
    extension = Path(file.filename or "").suffix.lower()
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )

    video_id = uuid.uuid4().hex
    filename = f"{video_id}{extension}"
    filepath = UPLOAD_DIR / filename

    size = 0
    with filepath.open("wb") as out:
        while chunk := file.file.read(1024 * 1024):
            size += len(chunk)
            if size > MAX_UPLOAD_BYTES:
                out.close()
                filepath.unlink(missing_ok=True)
                raise HTTPException(status_code=413, detail="File too large (max 200 MB)")
            out.write(chunk)

    if size == 0:
        filepath.unlink(missing_ok=True)
        raise HTTPException(status_code=400, detail="Empty file")

    try:
        meta = probe_video(filepath)
        frames = extract_frames(filepath)
        if not frames:
            raise ValueError("No frames could be decoded from this video")

        thumbnail_path = save_thumbnail(frames[0], THUMBNAIL_DIR / f"{video_id}.jpg")

        scores, frame_top_labels, signals = classify_frames(frames)
        top_category = max(scores, key=scores.get)
        confidence = scores[top_category]
        benefit = build_benefit_analysis(
            top_category, confidence, frame_top_labels, signals, meta["duration"]
        )

        explanation = (
            f"The AI vision model (CLIP) compared sampled frames against text descriptions "
            f"of each category; {sum(1 for l, _ in frame_top_labels if l == top_category)} of "
            f"{len(frame_top_labels)} frames matched {top_category} most strongly."
        )

        connection = get_connection()
        try:
            connection.execute(
                """INSERT INTO videos
                   (id, original_name, filename, filepath, thumbnail_path, duration, size_bytes,
                    width, height, category, confidence, scores, summary, explanation,
                    benefit_about, benefit_learn, benefit_gain, benefit_useful_for,
                    benefit_action, signals, status)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ready')""",
                (
                    video_id,
                    file.filename,
                    filename,
                    str(filepath),
                    thumbnail_path,
                    meta["duration"],
                    size,
                    meta["width"],
                    meta["height"],
                    top_category,
                    confidence,
                    json.dumps(scores),
                    benefit["summary"],
                    explanation,
                    benefit["about"],
                    benefit["learn"],
                    benefit["gain"],
                    benefit["useful_for"],
                    benefit["action"],
                    json.dumps(signals),
                ),
            )
            connection.commit()
        finally:
            connection.close()

        return get_video(video_id)
    except HTTPException:
        raise
    except Exception as exc:
        filepath.unlink(missing_ok=True)
        raise HTTPException(status_code=500, detail=f"Failed to process video: {exc}") from exc


@app.patch("/api/videos/{video_id}")
def update_video(video_id: str, body: dict):
    category = body.get("category")
    if not category or category not in CATEGORIES:
        raise HTTPException(status_code=400, detail=f"category must be one of: {', '.join(CATEGORIES)}")

    connection = get_connection()
    try:
        row = connection.execute("SELECT id FROM videos WHERE id = ?", (video_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Video not found")
        connection.execute(
            "UPDATE videos SET user_category = ?, corrected = 1 WHERE id = ?",
            (category, video_id),
        )
        connection.commit()
    finally:
        connection.close()

    return get_video(video_id)


@app.delete("/api/videos/{video_id}")
def delete_video(video_id: str):
    connection = get_connection()
    try:
        row = connection.execute("SELECT * FROM videos WHERE id = ?", (video_id,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Video not found")
        Path(row["filepath"]).unlink(missing_ok=True)
        if row["thumbnail_path"]:
            Path(row["thumbnail_path"]).unlink(missing_ok=True)
        connection.execute("DELETE FROM videos WHERE id = ?", (video_id,))
        connection.commit()
    finally:
        connection.close()
    return {"ok": True}


@app.get("/api/video/{video_id}/file")
def video_file(video_id: str):
    connection = get_connection()
    try:
        row = connection.execute("SELECT filepath FROM videos WHERE id = ?", (video_id,)).fetchone()
    finally:
        connection.close()
    if not row:
        raise HTTPException(status_code=404, detail="Video not found")
    return FileResponse(row["filepath"], media_type="video/mp4")


def _row_to_video(row) -> dict:
    data = dict(row)
    data["scores"] = json.loads(data.get("scores") or "{}")
    data["signals"] = json.loads(data.get("signals") or "{}")
    data["video_url"] = f"/api/video/{data['id']}/file"
    data["thumbnail_url"] = f"/api/thumbnail/{data['id']}"
    data["corrected"] = bool(data.get("corrected"))
    return data


@app.get("/api/thumbnail/{video_id}")
def thumbnail_file(video_id: str):
    connection = get_connection()
    try:
        row = connection.execute(
            "SELECT thumbnail_path FROM videos WHERE id = ?", (video_id,)
        ).fetchone()
    finally:
        connection.close()
    if not row or not row["thumbnail_path"]:
        raise HTTPException(status_code=404, detail="Thumbnail not found")
    return FileResponse(row["thumbnail_path"], media_type="image/jpeg")

@app.post("/api/dm/translate")
def translate_dm(body: dict):
    text = (body.get("text") or "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text is required")
    from deep_translator import MyMemoryTranslator
    translated = MyMemoryTranslator(source="te-IN", target="en-GB").translate(text)
    return {"translated": translated}
# Serve the built frontend (npm run build) so one command can run everything.
if DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(DIST_DIR), html=True), name="frontend")
