import cv2
import numpy as np
from PIL import Image

from .config import MAX_FRAMES


def probe_video(path):
    capture = cv2.VideoCapture(str(path))
    if not capture.isOpened():
        raise ValueError("Could not open video file")

    try:
        frames_total = int(capture.get(cv2.CAP_PROP_FRAME_COUNT))
        fps = capture.get(cv2.CAP_PROP_FPS) or 30.0
        width = int(capture.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(capture.get(cv2.CAP_PROP_FRAME_HEIGHT))
        duration = frames_total / fps if fps > 0 else 0.0
    finally:
        capture.release()

    return {"duration": round(duration, 2), "width": width, "height": height}


def extract_frames(path, max_frames=MAX_FRAMES):
    capture = cv2.VideoCapture(str(path))
    if not capture.isOpened():
        raise ValueError("Could not open video file")

    try:
        frames_total = int(capture.get(cv2.CAP_PROP_FRAME_COUNT))
        if frames_total <= 0:
            frames_total = int(capture.get(cv2.CAP_PROP_POS_FRAMES)) or 1

        count = min(max_frames, max(1, frames_total))
        positions = np.linspace(0, max(0, frames_total - 1), count).astype(int)

        frames = []
        for position in positions:
            capture.set(cv2.CAP_PROP_POS_FRAMES, int(position))
            ok, frame = capture.read()
            if ok:
                frames.append(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
        return frames
    finally:
        capture.release()


def save_thumbnail(frame, out_path, width=480):
    height = int(frame.shape[0] * (width / max(1, frame.shape[1])))
    resized = cv2.resize(frame, (width, max(1, height)))
    image = Image.fromarray(resized)
    image.save(out_path, "JPEG", quality=82)
    return str(out_path)
