# Katalyzr design

How Katalyzr looks, reads and behaves, and why. Follow this when you change anything a person sees. Most rules here came from user testing; the [changelog](CHANGELOG.md) row behind each one is in brackets.

## Design values

1. **Human connection first.** Katalyzr introduces people, it doesn't process applicants. Real faces, real names, two conversations, and a person (not an algorithm) choosing each match.
2. **Trust a close second.** People are invited without applying, so every screen has to answer "Why me? Who is this? What happens to my information?" before asking for anything.

When the two pull against each other, choose the one that keeps the person feeling understood rather than evaluated.

## Who it's for

- **Applicants:** "unicorns," thoughtful, high-agency people who often aren't job hunting. They're skeptical of unsolicited messages and value their time.
- **Hiring managers:** leaders who've recorded an Uncommon Operator episode with Karrie Sullivan and want people who think like them.

Katalyzr is **invite only** and **not built to scale**: CSG chooses each match by hand.

## Interaction model

- **Metaphor:** trading cards. You build your card, your match has one, and the two are compared side by side.
- **Objects:** your card, your match's card and a shared mindset fit score. The podcast episode and the two video calls are attached to the match.
- **Feedback and state:**
  - The card shows "X of 8" complete, and "Find my match" stays locked until it's done.
  - Shared traits are highlighted on both cards.
  - The next step stays locked until you've listened to the episode, or said you already have.
  - A progress bar along the bottom checks off each step, and steps you've reached stay clickable.
- **Core flow:** invitation → build your card → meet your match → episode → call with the psychologist → Mindset brief → call with the hiring manager → "You've been introduced." See the flow diagram in the [README](readme.md).

## Brand

Katalyzr uses Culminate Strategy Group's branding (`applicant/brand.css`).

| Role | Color | Variable |
|---|---|---|
| Header, dark backgrounds | Navy `#221f3b` | `--csg-navy` |
| Main buttons, links, accents | Periwinkle `#605d9e` (hover `#4d4a7e`) | `--csg-indigo` |
| Numbers, rules, play button, "ways out" | Coral `#f4687b` | `--csg-coral` |
| Shared-trait chips, current step | Pink wash `#fde4e8` | `--csg-pink-wash` |
| Light panels | Lavender `#efeff6` | `--csg-lavender` |
| Body text gray | `#565661` | `--csg-gray` |

- **Main buttons are periwinkle, not coral or red.** Coral buttons looked like Zoom's red "Stop sharing" [20].
- **Type:** Montserrat for headings, Carlito for body text. Small text was raised across the app because testers found it too small [25]. Keep anything people need to read at 13px or larger.
- **Layout:** desktop only, at least 1200px wide, because people watch an hour-long episode and take video calls inside Katalyzr.

## Patterns

- **Put what matters where people look.** Testers missed things in corners and below the fold: "Fill from LinkedIn" in the top corner [15], call lengths [18], "How did we find you?" behind a link [23], and the episode's transcript and download icons [33]. Key information goes at the top of the area it belongs to, not in a corner or tooltip.
- **Say how long things take.** Every step shows its time ("About 5 min," "About 30 minutes") [18, 24].
- **Show a real person early.** Karrie's photo, title and note are on the first page [23]. One tester said, "I see Karrie on the front page, so I immediately trust this."
- **Gray means "not yet," never "unavailable."** Testers read gray calendar days as booked [17]. Open days are periwinkle, and locked buttons say why they're locked.
- **Always give a way out**, with a confirmation that says what happens next: opt out on the first page, "End this introduction" before meeting the psychologist [34], and "Not the right fit?" at the brief.
- **Make people check, not just approve.** Each point of the Mindset brief asks "Does it sound like you?", and Approve stays locked until every point is answered [32].
- **Label prototype shortcuts** ("Prototype only · Skip to time") in the dashed `k-proto-skip` style, so nobody mistakes them for the real product.

## Writing

- **Plain, warm and short.** Write like a person at CSG talking to someone they respect. No HR or recruiting jargon.
- **Say "you" and name people:** "Elena," "Marcus," "Karrie," not "the hiring manager" or "the system."
- **Don't call it a test or an interview gauntlet.** The psychologist "puts how you think into words," and is "not a test" [17].
- **Explain the why before the ask**, for example why a psychologist comes first, and who sees your note to Marcus [27].
- **"Card," not "profile" or "résumé."** Explain it the first time: "Tell us how you work" [12, 24].
- Use sentence case for headings and buttons, and curly quotes and apostrophes (’ “ ”).

## Accessibility

- Every button has a visible label or an `aria-label`. Icon-only buttons show a tooltip on hover and keyboard focus.
- Every image has `alt` text and a `data-fallback` message if it fails to load.
- Pop-ups use `role="dialog"` and close with the close button or the Escape key.
- Don't rely on color alone. Selected chips and checks also show a check mark or bold text.
