---
name: deploy-and-verify-pages
description: >-
  Safely push changes to GitHub for HalalCrypto Compass (handling automated daily
  08:00 MYT bot commits), check GitHub Actions deployment health, recover from
  transient GitHub Pages deploy failures, and verify the live mobile site. Use
  whenever the user asks to push to GitHub, deploy, or check the live web/mobile app.
---

# Deploy & Verify HalalCrypto Compass on GitHub Pages

Follow this runbook whenever pushing changes to `origin/main` or verifying the live deployment at `https://zznopes.github.io/halal-crypto-compass/`.

## 1. Pre-Push Validation (Windows PowerShell)
- Always use `npm.cmd` (not `npm`) on Windows PowerShell:
  1. `npm.cmd test`
  2. `npm.cmd run build`

## 2. Commit & Sync with Daily Bot Commits
`origin/main` receives automated daily 08:00 MYT commits from `github-actions[bot]` updating `public/data/latest_analysis.json`, `public/data/history_log.json`, and `reports/*.md`.
1. Stage and commit local changes.
2. Fetch remote before pushing (or when `git push origin main` rejects with `fetch first`):
   - `git fetch origin`
   - Inspect incoming commits (`git log --oneline HEAD..origin/main`).
   - If `origin/main` only has automated `chore(daily)` data commits and your local commit already includes a fresher `daily_update.mjs` snapshot, rebase cleanly keeping the fresher data:
     `git rebase -X theirs origin/main`
   - Validate both JSON files parse cleanly and re-run `npm.cmd test` before pushing:
     `node -e "JSON.parse(require('fs').readFileSync('public/data/history_log.json','utf8')); JSON.parse(require('fs').readFileSync('public/data/latest_analysis.json','utf8')); console.log('JSON valid')"`
3. Push to `origin main`: `git push origin main`.

## 3. Verify GitHub Actions Deployment Run
Never assume a successful `git push` means GitHub Pages updated—`deploy-pages@v4` can fail transiently even after tests and build pass.
1. Query the latest workflow runs for `Zznopes/halal-crypto-compass`:
   ```powershell
   node -e "fetch('https://api.github.com/repos/Zznopes/halal-crypto-compass/actions/runs?per_page=3').then(r=>r.json()).then(d=>console.log(JSON.stringify((d.workflow_runs||[]).map(r=>({id:r.id,status:r.status,conclusion:r.conclusion,sha:r.head_sha.slice(0,7),url:r.html_url})),null,2)))"
   ```
2. If the latest run has `conclusion: "failure"`, inspect its job steps via `/actions/runs/<run_id>/jobs`.
   - If tests, build, and artifact upload all succeeded and only **Deploy to GitHub Pages** failed transiently, retrigger with:
     `git commit --allow-empty -m "chore: retrigger GitHub Pages deploy"`
     `git push origin main`
   - Wait ~55 seconds (using a scheduled timer, never shell `sleep`) and confirm the new run finishes with `conclusion: "success"`.

## 4. Verify Live Site on Mobile (`390×844`)
Once the Actions run succeeds, open `https://zznopes.github.io/halal-crypto-compass/` (with a fresh cache-buster query param like `?v=<short_sha>`) in the browser at `390×844` mobile viewport and confirm:
- New build assets are live (updated UI components & tabs are present).
- Live 60-second price ticker renders and its countdown ticks down.
- Interactive tools (e.g., Buy Calculator) calculate accurately.
- Zero console errors and zero horizontal overflow.
