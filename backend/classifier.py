import torch
from PIL import Image
from transformers import CLIPModel, CLIPProcessor

from .config import (
    CATEGORY_BENEFITS,
    CATEGORY_PROMPTS,
    CATEGORIES,
    MODEL_NAME,
    SIGNAL_PROBES,
)

_model = None
_processor = None
_category_texts = None
_signal_texts = None
_signal_labels = None


def load_model():
    global _model, _processor, _category_texts, _signal_texts, _signal_labels
    if _model is None:
        _processor = CLIPProcessor.from_pretrained(MODEL_NAME)
        _model = CLIPModel.from_pretrained(MODEL_NAME)
        _model.eval()
        _category_texts = list(CATEGORY_PROMPTS.values())
        _signal_labels = list(SIGNAL_PROBES.keys())
        _signal_texts = list(SIGNAL_PROBES.values())
    return _model, _processor


@torch.no_grad()
def classify_frames(frames):
    """Run CLIP zero-shot classification over extracted frames.

    Returns:
      scores: dict of category -> probability
      frame_top_labels: list of (category, probability) per frame
      signals: dict of content signal -> average probability
    """
    model, processor = load_model()

    frame_probs = []
    frame_top_labels = []
    signal_probs = []

    for frame in frames:
        image = Image.fromarray(frame)

        category_inputs = processor(
            text=_category_texts, images=image, return_tensors="pt", padding=True
        )
        outputs = model(**category_inputs)
        probs = outputs.logits_per_image.softmax(dim=1)[0].tolist()
        frame_probs.append(probs)
        best = int(max(range(len(probs)), key=lambda i: probs[i]))
        frame_top_labels.append((CATEGORIES[best], probs[best]))

        signal_inputs = processor(
            text=_signal_texts, images=image, return_tensors="pt", padding=True
        )
        signal_outputs = model(**signal_inputs)
        signal_probs.append(signal_outputs.logits_per_image.softmax(dim=1)[0].tolist())

    stacked = torch.tensor(frame_probs)
    mean_probs = stacked.mean(dim=0)
    mean_probs = mean_probs / mean_probs.sum()
    scores = {CATEGORIES[i]: round(float(p), 4) for i, p in enumerate(mean_probs)}

    stacked_signals = torch.tensor(signal_probs).mean(dim=0)
    signals = {_signal_labels[i]: round(float(p), 4) for i, p in enumerate(stacked_signals)}

    return scores, frame_top_labels, signals


def build_benefit_analysis(top_category, confidence, frame_top_labels, signals, duration):
    """Generate the AI benefit analysis: what it's about, what you learn,
    the practical benefit, what it's useful for, a short summary and a takeaway."""
    profile = CATEGORY_BENEFITS.get(top_category, CATEGORY_BENEFITS["Other"])

    agreeing = sum(1 for label, _ in frame_top_labels if label == top_category)
    total = len(frame_top_labels)

    # Content signals observed by the vision model, sorted strongest first.
    active_signals = sorted(signals.items(), key=lambda kv: kv[1], reverse=True)
    observed = [name.replace("_", " ") for name, value in active_signals if value >= 0.25][:3]

    about = (
        f"This looks like {profile['purpose']} — the vision model matched "
        f"{agreeing} of {total} sampled frames to the {top_category} description"
        + (f", and noticed {', '.join(observed)}" if observed else "")
        + "."
    )
    learn = f"You'll pick up {profile['learn']}."
    gain = f"The practical benefit: {profile['gain']}."
    useful_for = profile["useful_for"]

    summary = (
        f"A {round(duration)}-second reel classified as {top_category} "
        f"({round(confidence * 100)}% confidence). {learn} {gain}"
    )
    action = profile["action"]

    return {
        "about": about,
        "learn": learn,
        "gain": gain,
        "useful_for": useful_for,
        "summary": summary,
        "action": action,
        "signals": signals,
    }
