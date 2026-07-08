# JARVIS MARK III — Standing rules for Claude Code

Owner: Alexander Goran | Mission: Harvard REA Nov 1, 2026
Live: https://alexandergoran.github.io/jarvis/ (repo Alexandergoran/jarvis, GitHub Pages, main branch root)

---

## STANDING RULES (fire every session, no asking)

1. After every push → append one line to CHANGELOG.md: `date — version — Added/Changed/Fixed`
2. After every push → bump `CACHE` in sw.js AND `JARVIS.VERSION` in js/config.js (keep them in lockstep)
3. All personal data stays in localStorage on-device (`jarvis3.*` keys). Never commit secrets, API keys, or personal data
4. Deadlines/model/thresholds live in js/config.js — edit there only; deadlines are also user-editable in the SYS view
5. Keep all paths relative — app lives under the /jarvis/ GitHub Pages subpath
6. Regenerate artifact.html (`python3 tools/build_artifact.py`) whenever html/css/js change

---

## ARCHITECTURE (hybrid: PWA shell + Claude-as-brain)

- Static PWA, no framework, no build step: index.html + css/(tokens|hud).css + js/(config|storage|components|brain|app).js + sw.js + manifest
- **The brain** (js/brain.js): fetch("https://api.anthropic.com/v1/messages") with NO API key.
  Inside a published Claude artifact, Anthropic's monkey-patched fetch proxies the call and bills
  the signed-in viewer. On GitHub Pages the call fails and the app degrades honestly to cached data
  ("LINK: STANDALONE"). All UI goes through askJarvis() so the transport is swappable.
- **artifact.html** is the single-file bundle (built by tools/build_artifact.py) for pasting into
  Claude to publish as an AI-powered artifact. Same code, inlined.
- If Anthropic changes the artifact fetch mechanism, check Simon Willison's blog + support.claude.com,
  then update only js/brain.js. If the model string 400s, update JARVIS.config.model only.

## HONEST-PHYSICS GUARDRAILS (hard rules — do not violate, do not let features imply otherwise)

- NO background monitoring, daemons, or push notifications. "Autonomy" = rituals that run when opened + one-tap triggers. UI copy must say so.
- NEVER send email. Connectors are read/create-only; drafting is OK.
- Calendar events are created ONLY after an explicit approve tap on an exact displayed event (title/date/time). The standalone fallback opens a prefilled Google Calendar draft the user saves themselves.
- Degraded capabilities are labeled (LINK: STANDALONE, voice-input hidden in installed PWAs).

## STARK HUD DESIGN SYSTEM (anti-slop rules — treat each violation as a bug)

- Tokens live in css/tokens.css. Palette only: void/panel/hud-cyan/hud-cyan-dim/ice/core-white/amber/amber-hot/red-alert. Cyan = structure, amber/red = meaning, white-hot = live cores. Pure #000/#fff banned.
- Type: Orbitron (display), Rajdhani (UI labels, all-caps, tracked), Share Tech Mono (numerals/data). Inter/Roboto banned as headline.
- Geometry: hairlines + whitespace + corner brackets/angled cuts. NO uniform rounded cards, no cards-in-cards, no colored left-border strips, border-radius max 2px.
- NO emoji anywhere — all icons are hand-built inline SVG.
- Motion: transform/opacity only, <300ms — documented exceptions: the boot sequence and load-time assembly reveals (the 900ms gauge-arc draw, SVG stroke-dashoffset). Every animation maps to a real state change; prefers-reduced-motion + the SYS override fully honored.
- Text colors: --ice for body, --ice-dim for secondary text (>=4.5:1 on --void); --hud-cyan-dim is for hairlines/borders/rings ONLY, never text.
- Every visual element binds to real data ("if it doesn't work, it's out"): gauge ticks = weeks, reactor outer segments = last 14 days of streak, timeline nodes = real events.

## SHIP

```bash
git add -A && git commit -m "vX.Y.Z — description" && git push
```

gh CLI is NOT installed on this machine; plain `git push` over HTTPS works (osxkeychain).
After push: verify https://alexandergoran.github.io/jarvis/ (Pages takes ~1 min), remind Alexander
to relaunch the installed app once so the new service-worker cache activates.

## PHASE 3 (build when Alexander says go)

- [ ] Publish artifact.html as a Claude AI-powered artifact and wire real Gmail/Calendar MCP testing
- [ ] GitHub Actions pre-generated brief.json (needs API key in repo secrets + raw Google OAuth — see dossier caveats)
- [ ] Essay pipeline tracker, SAT wrong-answer diagnosis
