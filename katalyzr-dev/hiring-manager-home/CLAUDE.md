# Katalyzr — Hiring manager homepage

A straight copy of the applicant homepage (`../home/`) for the hiring manager side, made Dec 19, 2026 so Fianna can see it and then change it. Only the parts needed to make it work for a hiring manager were changed:

- **Sign-in:** uses the hiring manager side's sign-in (`katalyzr-manager-session-v1` in sessionStorage). Not signed in as a hiring manager → sent to `../hiring-manager/`. Sign out → back there.
- **Who's who:** "you" is the hiring manager and "your match" is the candidate (Jordan). In `home.js` the sample data constants keep their old names: `APPLICANT` now holds Elena (you), `HIRING_MANAGER` holds Jordan (your match).
- **Your card:** read from and saved to the hiring manager's saved progress (`katalyzr-manager-v2:<username>`), so edits here show on the hiring manager side too. None yet → Elena's sample card.
- **Schedule:** the wide button under the tiles opens step 2's calendar in a pop-up (`scheduleModal()`, `../schedule.js`). Saves on every click into the same saved progress (`availability`), so both places always match.
- **Saved page/settings:** `katalyzr-hm-home-view-v1:<username>`, separate from the applicant homepage.

Wording is written for hiring managers (Dec 19, 2026): "your candidate" instead of "your match", the hiring manager's own journey (recorded the episode → accepted Karrie's invitation → card and schedule → matched → read the brief → introduction → decision), past candidates (Daniel, Sofia) with hiring-manager outcomes, and the Episodes tile is now **Roles Needed** (`rolesPage()`): the role on file with Culminate (first, the one from their episode) and a form to send a new or changed role (title, team, arrangement, 2–4 must-have skills, timing, notes for Karrie). Sent roles and earlier versions are saved under `katalyzr-hm-roles-v1:<username>` until there's a backend; CSG's team would review them and update the profile. Layout and styles are still the applicant homepage's. The hiring manager introduction's last step links here with `?stage=introduced` ("Take me home").

Files are the same as `../home/` (see `../home/CLAUDE.md`).
