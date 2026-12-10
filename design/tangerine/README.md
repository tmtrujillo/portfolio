# Tangerine source art

Taylor's Gemini drawings and the scripts that turned them into
`src/lib/tangerine-art.ts`. Nothing here is served.

To retrace (from this folder, in a Python environment with `potracer`,
`numpy`, `pillow` and `scipy`):

1. `python trace.py` reads the two drawings and writes `traced.json`.
2. `python build.py` writes `preview.html`, every mood at several sizes.
3. `python gen_ts.py` writes `src/lib/tangerine-art.ts`.

Which cell is which mood is set in `trace.py` (`faces`); presenting and
thinking are built from the neutral face in `build.py`.
