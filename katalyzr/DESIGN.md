# Katalyzr design

How Katalyzr looks, reads and behaves, and why. I designed Katalyzr as a prototype for Culminate Strategy Group (CSG) and tested it with three people in think-aloud sessions, changing it after each one. Most of the guidelines below came out of that testing. A number in brackets, like [23], points to the change in the [changelog](CHANGELOG.md) that led to it, along with the evidence behind it.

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

## Writing: how I chose the wording

This section explains my thinking behind the words in Katalyzr: the guidelines I followed when I wrote the app's text and rewrote it after each round of testing. It describes how the product talks to people. It isn't something people do in the app.

The people reading Katalyzr's screens never applied for anything. They got an unexpected invitation, so every sentence had to make them feel respected rather than evaluated, and make clear what they were agreeing to.

- **I kept it plain, warm and short.** I wrote as if someone at CSG were talking to a person they respect, and avoided HR and recruiting jargon. The first tester found the opening page overwhelming, so each round of changes cut words [11, 24].
- **I used "you" and real names.** The app names the people involved instead of saying "the hiring manager" or "the system": Karrie Sullivan, CSG's CEO, who sends the invitation; Marcus, the psychologist; and Elena, the hiring manager in the sample match. The product is about meeting people, so the wording should feel like it.
- **I avoided words that make it sound like an evaluation.** A tester found the idea of meeting a psychologist scary, so I reframed that step: Marcus "puts how you think into words," and the screen says it's "not a test" [17].
- **I explained the why before asking for anything.** Testers wondered why a psychologist comes first and who would see their notes, so the app now answers those questions before the step that raises them [17, 27].
- **I used "card," not "profile" or "résumé."** Building a profile sounded like work to testers, so the card is introduced as "Tell us how you work," and the app says up front that it's the only thing you'll fill out [12, 24].
- I used sentence case for headings and buttons, and curly quotes and apostrophes (’ “ ”), so the text reads like writing rather than a form.

## Accessibility

- Every button has a visible label or an `aria-label`. Icon-only buttons show a tooltip on hover and keyboard focus.
- Every image has `alt` text and a `data-fallback` message if it fails to load.
- Pop-ups use `role="dialog"` and close with the close button or the Escape key.
- Don't rely on color alone. Selected chips and checks also show a check mark or bold text.
