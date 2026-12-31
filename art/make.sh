#!/bin/bash
# Renders every picture of the building at full size. On two processor cores this takes about 45 minutes, with a graphics card far less.
# First, once:  python3 -m venv art/venv && art/venv/bin/pip install bpy==5.3.1 fonttools brotli uharfbuzz pillow numpy     (Python 3.13)
cd "$(dirname "$0")" && mkdir -p out && PY=./venv/bin/python
EXPO=.15 $PY roof.py 2400 48; OFF=1 EXPO=.15 $PY roof.py 1400 24; $PY sign.py
EXPO=.18 $PY r9.py 2400 48 depth; EXPO=.12 $PY r8.py 2400 48 depth; EXPO=.45 $PY r7.py 2400 48 depth; EXPO=.10 $PY r6.py 2400 48 depth; EXPO=.22 $PY r5.py 2400 48 depth; EXPO=.18 $PY r4.py 2400 48 depth; EXPO=.15 $PY r0.py 2400 56 depth
cd .. && node scripts/pictures.mjs art/out art/photos
