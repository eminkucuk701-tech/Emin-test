import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))


@pytest.fixture(autouse=True)
def folders(tmp_path, monkeypatch):
    from clipmaschine import config, export, pipeline
    (tmp_path / "work").mkdir()
    for m, k, v in ((config, "WORK", tmp_path / "work"), (pipeline, "WORK", tmp_path / "work"),
                    (config, "OUTPUT", tmp_path / "OUTPUT"), (export, "OUTPUT", tmp_path / "OUTPUT")):
        monkeypatch.setattr(m, k, v)
    for k in ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "OPUS_API_KEY"):
        monkeypatch.delenv(k, raising=False)
    return tmp_path


def talk(n=60, sec=0.4, gap=0.05, every=8, pause=0.3, t=1.0):
    """Künstliches Gespräch: alle `every` Wörter endet ein Satz."""
    words = []
    for i in range(n):
        words.append({"w": f"Wort{i}" + ("." if i % every == every - 1 else ""), "s": round(t, 2), "e": round(t + sec, 2)})
        t += sec + (pause if i % every == every - 1 else gap)
    return words
