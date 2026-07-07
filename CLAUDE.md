# JARVIS — Standing rules for Claude Code

Owner: Alexander Goran | Mission: Harvard REA Nov 1, 2026
Sibling app: Money Basics (same stack, same pipeline — follow that pattern)

---

## STANDING RULES (fire every session, no asking)

1. After every push → append one line to CHANGELOG.md: `date — version — what changed`
2. After every push → bump `CACHE` string in sw.js (e.g. jarvis-v1.0.1) so Alexander's phone picks up the new build
3. All personal data stays in localStorage on-device. Never commit secrets, API keys, or personal data
4. Countdown targets, links, and commands live in the CONFIG block at top of index.html script — edit there only
5. Keep all paths relative (manifest, sw.js, icons/) — app lives under /jarvis/ GitHub Pages subpath
6. Version lives in the index.html footer and CHANGELOG.md — bump on every ship
7. Announce "🔄 new chat time" when context gets long

---

## HOW TO SHIP (run these once to set up, then push to deploy)

```bash
# First-time setup (run from inside this folder)
git init
git add -A
git commit -m "JARVIS v1.0 — initial build"
gh repo create jarvis --public --source=. --remote=origin --push

# Enable GitHub Pages (root of main branch)
gh api repos/{owner}/jarvis/pages \
  -X POST \
  -f "source[branch]=main" \
  -f "source[path]=/"

# Subsequent deploys
git add -A && git commit -m "vX.X — description" && git push
```

Live URL: `https://<github-username>.github.io/jarvis/`

---

## AFTER DEPLOY — TELL ALEXANDER

1. The live URL
2. iPhone install: Safari → that URL → Share → Add to Home Screen
3. Set `links.money.url` in CONFIG to the live Money Basics URL

---

## ARCHITECTURE

- Single file: `index.html` (no build step, no framework, no node_modules)
- Service worker: `sw.js` (offline cache — bump CACHE on every deploy)
- Manifest: `manifest.webmanifest`
- Icons: `icons/` (180, 192, 512 px)
- All state: localStorage (stays on phone, never leaves device)

---

## PHASE 2 FEATURES (build when Alexander says go)

- [ ] Google Calendar OAuth → pull today's real events into the brief
- [ ] Gmail OAuth → inbox sweep for dates
- [ ] Google Classroom scrape via Chrome extension → assignments auto-surface
- [ ] Essay pipeline tracker (draft → red-pen → anti-slop → Drive)
- [ ] SAT wrong-answer photo upload → pattern diagnosis

---

## WHAT JARVIS DOES NOT DO (by design — do not add these)

- No background daemons or silent actions
- No sending email or taking irreversible actions without explicit yes
- No API keys committed to the repo
