#!/usr/bin/env python3
"""Bundle the PWA into artifact.html — one self-contained file suitable for
publishing as a Claude AI-powered artifact (artifacts are single-file).
Inlines local CSS/JS, drops the manifest/icon/SW links (meaningless in the
artifact sandbox; sw registration in app.js already no-ops there)."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
html = (ROOT / "index.html").read_text()

def inline_css(m):
    href = m.group(1)
    return "<style>\n" + (ROOT / href).read_text() + "\n</style>"

def inline_js(m):
    src = m.group(1)
    return "<script>\n" + (ROOT / src).read_text() + "\n</script>"

html = re.sub(r'<link rel="stylesheet" href="\./([^"]+)">', inline_css, html)
html = re.sub(r'<script src="\./([^"]+)"></script>', inline_js, html)
html = re.sub(r'\n<link rel="(manifest|apple-touch-icon|icon)"[^>]*>', "", html)

(ROOT / "artifact.html").write_text(html)
print("artifact.html written (%d KB)" % (len(html) // 1024))
