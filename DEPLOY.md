# Ship JARVIS MARK III

## For Claude Code (every deploy)
1. Bump `JARVIS.VERSION` (js/config.js) + `CACHE` (sw.js) in lockstep; add a CHANGELOG.md line.
2. `python3 tools/build_artifact.py` to refresh artifact.html.
3. `git add -A && git commit -m "vX.Y.Z — description" && git push`
   (gh CLI is not installed; plain git push over HTTPS works via Keychain.)
4. Verify https://alexandergoran.github.io/jarvis/ — Pages redeploys in ~1 minute.

## For Alexander

**iPhone / Mac install (the shell):**
1. Open https://alexandergoran.github.io/jarvis/ in Safari.
2. Share → Add to Home Screen (iPhone) / Add to Dock (Mac).
3. After any update, close and relaunch once so the new cache activates.

**Turning the brain on (the live intelligence):**
1. In the Claude app, start a chat and paste the full contents of `artifact.html`,
   asking Claude to create it as an artifact, then publish the artifact.
2. Open the published artifact link — the console and morning brief now call Claude
   for real (billed to your own Claude subscription, no API key anywhere).
3. First time the brief runs, approve Gmail + Google Calendar access when prompted
   (requires those connectors enabled in Claude settings).

The GitHub Pages install works offline and keeps streaks/directives/cached briefs;
it shows LINK: STANDALONE because the Claude fetch proxy only exists inside the
published artifact. Both share the same codebase.
