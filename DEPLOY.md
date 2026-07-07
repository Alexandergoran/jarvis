# Ship JARVIS

## For Claude Code (run these)
1. `git init`, initial commit of everything in this folder.
2. Create a **public** GitHub repo named `jarvis` (Pages requires public on the free plan) and push main. `gh repo create jarvis --public --source=. --push` works if gh is authed.
3. Enable GitHub Pages: branch `main`, folder `/ (root)`. Via CLI: `gh api repos/{owner}/jarvis/pages -X POST -f "source[branch]=main" -f "source[path]=/"`
4. Fill the TODO in index.html CONFIG: set `links.money.url` to the live Money Basics URL (it's in the money-basics repo / its Pages settings).
5. Verify `https://<username>.github.io/jarvis/` loads — icons, manifest, and sw must all resolve (paths are relative; keep them that way).
6. Report the live URL back to Alexander and log v1.0 in CHANGELOG.md.

## For Alexander (iPhone install — 30 seconds)
1. Open the URL in **Safari**.
2. Share button → **Add to Home Screen** → Add.
3. Launch from the icon: full-screen, no browser chrome, works offline after first load.

Updates later: after Claude Code pushes a new version, close and relaunch the app once — the service worker picks up the new cache.
