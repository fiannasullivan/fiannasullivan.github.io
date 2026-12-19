# Katalyzr — Hiring manager homepage

A straight copy of the applicant homepage (`../home/`) for the hiring manager side, made Dec 19, 2026 so Fianna can see it and then change it. Only the parts needed to make it work for a hiring manager were changed:

- **Sign-in:** uses the hiring manager side's sign-in (`katalyzr-manager-session-v1` in sessionStorage). Not signed in as a hiring manager → sent to `../hiring-manager/`. Sign out → back there.
- **Who's who:** "you" is the hiring manager and "your match" is the candidate (Jordan). In `home.js` the sample data constants keep their old names: `APPLICANT` now holds Elena (you), `HIRING_MANAGER` holds Jordan (your match).
- **Your card:** read from and saved to the hiring manager's saved progress (`katalyzr-manager-v2:<username>`), so edits here show on the hiring manager side too. None yet → Elena's sample card.
- **Saved page/settings:** `katalyzr-hm-home-view-v1:<username>`, separate from the applicant homepage.

Everything else (tiles, wording, journey steps, past matches, styles) is still the applicant's, including text written for applicants. The hiring manager introduction's last step links here with `?stage=introduced` ("Take me home").

Files are the same as `../home/` (see `../home/CLAUDE.md`).
