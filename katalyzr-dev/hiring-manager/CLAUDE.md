# Katalyzr — Hiring Manager Prototype

The hiring manager's side of a Katalyzr introduction. Plain HTML/CSS/JS, no build step. Same look, sign-in page and engine as the Applicant Prototype (`../applicant/`): `styles.css` is a copy; `brand.css` is the applicant's plus a short "Hiring manager side only" part at the bottom (change the shared part on both sides); and the helpers, cards, booking calendar, video call, saving and error handling in `app.js` came from it.

Flow (from the "Hiring manager flow" board in the Katalyzr User Flow design, updated to match the applicant side — no matching bot, Culminate chooses by hand):
- Sign in — same page as applicants; the login says who you are. Demo logins: `elena.vasquez` (hiring manager) and `jordan.ellis` (applicant), both `Katalyzr2026`. Signing in on either prototype with the other role's login hands off to the other prototype (`katalyzr-signin-handoff` in localStorage). The password is never saved.
- 0 Welcome — personal invitation from Karrie (less trust-building needed: they already know her). Karrie's note, "How do we find candidates?" and the time for each step are shown on the page, like the applicant side. Opt out.
- 1 Build your card — like applicants; "Fill from LinkedIn" reads their LinkedIn PDF (`../linkedin-pdf.js`, with `splitCompany` because this card has a Company box) or "Use my episode" fills what was said on Uncommon Operator. The card is secondary to the role and episode in matching.
- 2 Set your schedule — calendar for the next 4 weeks (weeks run Sunday–Saturday; only weekdays can be picked); pick a day, then every 1-hour block they're free (8:00 AM–6:00 PM CT). "Repeat weekly" repeats a time on that weekday from that day on, with no end date; it can be changed on a single day, and deleted one time at a time, a whole weekday at once, or everything at once (with Undo). At least 3 times. The logic, drawing and saved format (`state.availability`) are in `../schedule.js`, which the homepage's Schedule pop-up also uses. The 3 offered times follow the schedule until a call is booked; a booked call never moves by itself.
- 3 Flip to see your match — one candidate chosen by hand; "How we found Jordan" trust panel; the next step sits at the top left under the heading: Request an introduction (optional note; prototype: Jordan accepts at once) or Pass (reason: skills, culture, timing).
- 4 Read the Mindset brief — Jordan's progress + the brief Jordan approved, written by Dr. Marcus Hale. "Let Culminate know" passes from here too.
- 5 Interview — pick one of the 3 times Jordan offered from your schedule (`candidateOffers()` stands in for Jordan until there's a backend), or "Pick another time from your schedule"; "Change time" goes back to the 3 times. Join locked until the booked time (dev logins: open right away); video call. No call length is shown: the hiring manager decides.
- 6 Your decision — yes / no; a no needs a reason.
- 7 Introduction complete.

Progress bar: steps already reached stay clickable in light purple (`state.furthest`), unless the card or schedule is no longer complete.

Saving: `katalyzr-manager-v2` in localStorage (step, card, role, intro, pass, booking, decision…). `?restart=1` starts fresh. Asset links end in `?v=N`: bump N when you change a CSS/JS file.
