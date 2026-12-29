# AGENTS.md — instructions for AI coding agents

This file tells AI coding agents (Claude Code, Codex, Copilot and others) how to work on Katalyzr. People should start with [README](readme.md), [CONTRIBUTING](CONTRIBUTING.md) and [DESIGN](DESIGN.md).

## What this is

Katalyzr is an invite-only prototype by Culminate Strategy Group (CSG) that introduces hand-picked applicants to hiring managers who think the way they do. It's a static site served by GitHub Pages at `https://fiannasullivan.github.io/katalyzr/`. It is a **prototype**: there's no server, no database and no real email or video. Everything is saved in the browser.

## Layout

| Path | What it is |
|---|---|
| `applicant/` | The Applicant Prototype: sign-in, invitation, card, match, episode, psychologist call and Mindset brief, hiring manager call. Main app is `applicant/app.js`. |
| `home/` | The applicant homepage: Your Matches, Episodes, Your Card, Settings. Main app is `home/home.js`. |
| `hiring-manager/` | The hiring manager's side, still in progress. |
| `accounts.js` | Logins shared by all three pages (`window.KatalyzrAccounts`), plus per-person saved cards and sessions. |
| `mindsets.js`, `mindsets.css` | Primary and secondary mindset on every card, plus "Request a mindset change." Shared by all four pages (`window.KatalyzrMindsets`). Made-up scores for fictional people only. |
| `schedule.js`, `schedule.css` | The hiring manager's schedule (calendar, "Repeat weekly", deleting). Shared by step 2 in `hiring-manager/` and the "Schedule" pop-up in `hiring-manager-home/` (`window.KatalyzrSchedule`). |
| `linkedin-pdf.js` | Reads a LinkedIn "Save to PDF" file in the browser to fill a card. |
| `vendor/pdfjs/` | pdf.js (Apache 2.0). Don't edit. |
| `tools/add-tester.py` | Makes an anonymous tester login with a hashed password. |
| `prototype-1.html`, `prototype-2.html`, `prototype-3/` | Older prototypes, kept to show how the design changed. Don't edit. |

Each app folder has its own `CLAUDE.md` with details. Read the one for the folder you're changing before you start.

## How the apps are built

- Plain HTML, CSS and JavaScript, no build step and no npm. Don't add frameworks or dependencies.
- Each app is one IIFE. Data sits at the top, then a `state` object. `render()` rebuilds the page from HTML strings, and one function draws each screen (for example `episodeScreen()`, `mindsetBrief()`).
- Clicks go through one delegated listener keyed on `data-action` attributes. Add a new `case` there; don't attach listeners to elements directly.
- Escape any user text with `esc()` before putting it into HTML.
- `styles.css` is compiled Tailwind and only has classes already in use. New styles go at the bottom of `brand.css` as plain CSS, with a comment saying why.
- Progress is saved to `localStorage` per login. If you add something to `state` that should survive a refresh, add it to `writeProgress()` and `loadProgress()`, and clean saved values before use.

## Rules

1. **Bump the `?v=N`** on any CSS or JS link in `index.html` when you change that file, or browsers show the cached copy.
2. **Desktop only.** Layouts assume a window at least 1200px wide. Don't add mobile layouts unless asked.
3. **Follow [DESIGN.md](DESIGN.md)**, especially the design values (human connection, then trust) and the wording rules.
4. **Privacy:** never add testers' real names, emails or any plain-text passwords to `accounts.js`. Testers are anonymous (`guest.NNN`). Don't log, send or store anything outside the browser.
   This site is public, so never put a real person's mindset scores in `mindsets.js` or anywhere else in the repo.
5. **Every change traces to evidence.** Say in the commit message what prompted it (a tester quote, a bug, a design decision), and add a row to [CHANGELOG.md](CHANGELOG.md).
6. **No prototype shortcuts for regular users.** Katalyzr is becoming a real app. Test tools (the "Dev · jump to" menu, "Dev · Fill with sample", auto-booked calls) only show for logins with `dev: true` in `accounts.js`; check `isDev()` before adding one.
7. Don't edit `vendor/` or the old prototypes.

## Checking your work

There are no automated tests. Before you finish:

1. Serve the repo root (`python3 -m http.server 8000`) and open `http://localhost:8000/katalyzr/applicant/`.
2. Click **Try it as a guest** and walk through every step you touched, at a 1400px-wide window.
3. Refresh in the middle of the step and check your place is kept.
4. Check the browser console for errors. A missing `favicon.ico` is expected; anything else isn't.
5. Run `node --check` on any JS file you changed.
