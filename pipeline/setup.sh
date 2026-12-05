#!/usr/bin/env bash
# Re-installs the video stack in a fresh cloud container (~10-20 min).
# Voice: Chatterbox Multilingual (MIT) in its own Python 3.11 venv + faster-whisper for QA.
# Render: pycairo + numpy + ffmpeg.
set -euo pipefail
VENV=${VENV:-/home/user/venvs/cb}
pip3 install --break-system-packages -q pycairo numpy soundfile pillow 2>&1 | tail -2 || \
  (apt-get install -y -q libcairo2-dev pkg-config python3-dev && pip3 install --break-system-packages -q pycairo)
if [ ! -x "$VENV/bin/python" ]; then
  uv venv -q -p 3.11 "$VENV"
fi
uv pip install -q -p "$VENV/bin/python" --index-strategy unsafe-best-match \
  --extra-index-url https://download.pytorch.org/whl/cpu \
  "torch==2.6.0+cpu" "torchaudio==2.6.0+cpu" chatterbox-tts "setuptools<81" faster-whisper soundfile
# Piper Thorsten (CC0) clip as clone reference
mkdir -p /home/user/models
cd /home/user/models
[ -f de_DE-thorsten-high.onnx ] || curl -sL -o de_DE-thorsten-high.onnx https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/de_DE-thorsten-high.onnx
[ -f de_DE-thorsten-high.onnx.json ] || curl -sL -o de_DE-thorsten-high.onnx.json https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/de_DE-thorsten-high.onnx.json
uv pip install -q -p "$VENV/bin/python" piper-tts
# HyperFrames (HeyGen, Apache 2.0): CLI + Claude Code plugin (skills: hyperframes, media-use, style-sampling, ...)
npm i -g -s hyperframes && hyperframes telemetry disable >/dev/null 2>&1 || true
if command -v claude >/dev/null; then
  claude plugin marketplace add heygen-com/hyperframes >/dev/null 2>&1 || true
  claude plugin install hyperframes@hyperframes >/dev/null 2>&1 || true
fi
echo SETUP_DONE
