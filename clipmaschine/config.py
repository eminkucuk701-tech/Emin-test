"""Einstellungen. Alles über Umgebungsvariablen oder eine .env-Datei, nie im Quellcode."""
import os
from pathlib import Path

os.environ.setdefault("OPENCV_LOG_LEVEL", "ERROR")
ROOT = Path(__file__).resolve().parent.parent
ASSETS = Path(__file__).resolve().parent / "assets"


def _load_env(path=ROOT / ".env"):
    if path.exists():
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                if v.strip():
                    os.environ.setdefault(k.strip(), v.strip().strip("\"'"))


_load_env()
W, H, FPS = 1080, 1920, 30
MIN_S, MAX_S = 30.0, 60.0
LUFS = -14.0
OUTPUT = Path(os.environ.get("CLIP_OUTPUT", ROOT / "OUTPUT"))
WORK = Path(os.environ.get("CLIP_WORK", ROOT / "work"))
MODEL = os.environ.get("CLIP_MODEL", "claude-opus-5-6")
EFFORT = os.environ.get("CLIP_EFFORT", "high")
WHISPER = os.environ.get("CLIP_WHISPER", "large-v3-turbo")
MAX_CLIPS = int(os.environ.get("CLIP_MAX", "5"))
MIN_SCORE = int(os.environ.get("CLIP_MIN_SCORE", "55"))
OPUS_URL = os.environ.get("OPUS_API_URL", "https://api.opus.pro")
FONT = ASSETS / "Poppins-ExtraBold.ttf"


class ClipError(Exception):
    """Fehler, dessen Text der Nutzer direkt sehen soll. code: HTTP-Status, falls ein Server geantwortet hat."""

    def __init__(self, text, code=None):
        super().__init__(text)
        self.code = code
