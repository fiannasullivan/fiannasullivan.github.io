# Katalyzr changelog

Every change to the Applicant Prototype from my first self-test through the final round of fixes, with the evidence that prompted it. P1–P3 are the three anonymous testers: P1 (v1, pilot, Dec 2), P2 (v2, Dec 4) and P3 (v3, Dec 8). Timestamps like "P1 21:19" point to the session recordings.

## Round 3: from prototype to app (Dec 19)

| # | Evidence | Change | Type | Verified? |
|---|---|---|---|---|
| 35 | I decided to turn Katalyzr from a prototype into a real app. | Removed every "Prototype only" shortcut: "Fill as Jordan" and "Fill as Elena" on sign-in, "Use Jordan's sample profile" in the LinkedIn import, "Skip to time" under booked calls (both sides), and "Back to the first match" on the homepage. | App | Yes, checked in the browser |
| 36 | Marcus's brief got "How they work" wrong on purpose so testers had something to push back on (#32). A real brief should match the applicant. | "How they work" now uses the working style and personality on the applicant's card. | App | Yes, checked in the browser |
| 37 | Hiring manager logins had plain-text passwords in the code, and there were no working logins for front-end work after removing the demo fill buttons. | Every login, hiring managers included, now lives in `accounts.js` as a salted hash; both sign-in pages check it and send each person to their side. Added two working logins (one applicant, one hiring manager) whose passwords are kept outside the repo. This still isn't real security (see the note at the top of `accounts.js`); that needs a backend. | App | Yes, every login tested on both sign-in pages |
| 38 | I needed to check every page quickly while fixing the front end, without filling in each step. | Dev logins (`dev: true` in `accounts.js`): a "Dev · jump to" page menu, "Dev · Fill with sample," sample data filled in when jumping ahead, and calls booked automatically and open right away. Everyone else (including guests) no longer sees the page menu or sample button. | App | Yes, every page checked with both dev logins; regular logins checked for no dev tools |
| 39 | Text on the hiring manager side was smaller than on the applicant side. The applicant side had a "bigger small text" rule (from tester feedback) that the hiring manager side never got. | Added the same rule to the hiring manager side, so the header, pages and progress bar match. Karrie's sign-off on the hiring manager invitation now uses the same name, title and photo sizes as the applicant side. | App | Yes, measured text sizes on every page of both sides |

## Round 2: changes after analyzing the sessions (Dec 16)

| # | Evidence | Change | Type | Verified? |
|---|---|---|---|---|
| 32 | P3 said the Mindset brief matched him even though "How he works" said the opposite of his card (Task 2, the only failed task). P1 was unsure what happens to her note (P1 34:10). | Each point of the brief asks "Does it sound like you?" with "Sounds like me" and "Not quite." "Not quite" opens the note to Marcus, started with that point. Approve stays locked until every point is checked. | Prototype | Partly: works on the live site; still needs a tester to confirm they notice the mistake |
| 33 | No tester used the transcript, notes or download options: P1 asked for them (P1 21:19), and P2 and P3 didn't notice them next to the player. | Centered note at the top of the episode: "Short on time? You can read the transcript, download the episode or take notes." | Prototype | Yes, re-tested on the live site |
| 34 | P2 questioned the option to end the introduction appearing before she'd met Elena (P2 09:05). I decided applicants should also have a way out right after the episode, before meeting Marcus. | "End this introduction" link on the psychologist page, after the episode and before the call, with its own confirmation ("You don't have to meet Marcus"). | Prototype | Yes, re-tested on the live site |
| — | People outside the study needed a way to try the prototype without an invitation login. | "Try it as a guest" button on the sign-in page. | Prototype | Yes, re-tested on the live site |

## Round 1: changes during testing (Dec 1–8)

| # | Date | Stage | Evidence | Change | Type | Verified? |
|---|---|---|---|---|---|---|
| 1 | Dec 1 | Self-test 1 | A refresh kept my place, but closing the tab or opening the link in a new tab lost all progress | Progress now saves per login in the browser, so it survives a closed or new tab | Prototype | Yes, re-tested in the browser |
| 2 | Dec 1 | Self-test 1 | Opening the hiring manager page wiped all saved applicant progress | Removed the wipe so the two sides don't clear each other | Prototype | Yes, re-tested in the browser |
| 3 | Dec 1 | Self-test 1 | Feedback on my test plan: use test passwords; opting out in Task 1 could end the session | Made two anonymous logins per tester (the second is a fresh start after opting out), with no names | Task instructions | Yes, every login tested |
| 4 | Dec 1 | Self-test 1 | I couldn't get past the 58-minute episode; the "I've listened" link was tiny and below the fold | Added an "I've already listened" button under Continue and removed the small link | Prototype | Yes, re-tested in the browser |
| 5 | Dec 1 | Self-test 1 | After booking, "Join video call" stayed locked until the real date; the skip button was below the fold | Calls open right after booking, with a note that the real app opens at the booked time | Prototype | Yes, re-tested in the browser |
| 6 | Dec 1 | Self-test 2 | "Fill as Jordan," "Fill with sample" and the step menu let testers skip the trust part of Task 1 | Hid those shortcuts for tester logins | Prototype | Yes, re-tested in the browser |
| 7 | Dec 1 | Self-test 2 | "In one sentence, what have you built?" is confusing if your work isn't building things | Changed to "In one sentence, what are you proudest of in your work?" | Prototype | Yes, re-tested in the browser |
| 8 | Dec 1 | Self-test 2 | Task 3's prompt had UI hints, and one probe asked testers to design the layout | Rewrote Task 3 without UI hints; probe changed to "What made it feel that way?" | Task instructions / interview guide | Yes |
| 9 | Dec 1 | Self-test 2 | Task 2 started "after your first conversation" with nothing telling testers how to get there | Added a lead-in: "Continue with your invitation until you've had your first conversation" | Task instructions | Yes, all testers reached Task 2 |
| 10 | Dec 1 | Self-test 2 | My notes had nowhere to record the card, match and booking steps between tasks | Added a "Getting there" column to the notes table | Notes template | Yes, used in every session |
| 11 | Dec 3 | Pilot (P1) | Overwhelmed by the information on the first page; didn't know what Katalyzr was from the sign-in page | Sign-in page explains Katalyzr; shorter "How did we find you?"; person outlines on the cards | Prototype | Partly: P2 still missed "How did we find you?" (row 23) |
| 12 | Dec 3 | Pilot (P1) | "Build your card" felt like work, and nothing told her when she was done | "Tell us how you work. Then the work is done."; "the only thing you'll fill out, about 5 minutes"; "That's it, you're done" | Prototype | Yes: P3 found the card "pretty easy" |
| 13 | Dec 3 | Pilot (P1) | Typed 18 years and got 81 | Fixed number entry in the card builder and homepage editor | Prototype | Yes, re-tested in the browser |
| 14 | Dec 3 | Pilot (P1) | The skill options didn't fit her and created friction | More skills, "Technical" renamed to "Professional," and a one-line hint under each group | Prototype | Yes: P3 liked picking two to three |
| 15 | Dec 3 | Pilot (P1) | She didn't notice "Fill from LinkedIn" in the top corner | Moved it into a box at the top of the form | Prototype | Yes, re-tested in the browser |
| 16 | Dec 3 | Pilot (P1) | Didn't know she had to listen before her first conversation; an hour-long episode felt like a lot | Next-step note on the match page; lock explained; transcript, download and notes icons next to the player | Prototype | Partly: P2 and P3 didn't notice the icons (fixed in row 33) |
| 17 | Dec 3 | Pilot (P1) | Hesitated at the grayed-out calendar; the left side looked like a menu; meeting a psychologist felt scary | Purple calendar; Marcus first, then Elena, then You; booked state outlined; psychologist step reframed | Prototype | Yes: P3 said the notes explaining Marcus helped |
| 18 | Dec 3 | Pilot (P1) | Couldn't find how long the call was | "About 30 minutes" on the booking and next to End call (45 for Elena) | Prototype | Yes, re-tested in the browser |
| 19 | Dec 3 | Pilot (P1) | Everything in the brief was right because it came from her card; "How long is Marcus around?"; unsure whether Marcus would reply | Deliberate mistake in the brief; email step when it's ready; note explained as one-way; "Marcus is around until you find the right match"; option to end the introduction | Prototype | Partly: the mistake was too subtle (row 30) |
| 20 | Dec 3 | Pilot (P1) | Coral buttons looked like Zoom's red "Stop sharing" | All main buttons changed to CSG periwinkle | Prototype | Yes, re-tested in the browser |
| 21 | Dec 3 | Pilot (P1) | Got stuck in the homepage card editor | Added a Home button at the top right | Prototype | Yes, re-tested in the browser |
| 22 | Dec 3 | Self-check after P1 | The site reopened still signed in as the last person | Closing the tab signs out; reopening shows sign-in; each login keeps its progress | Prototype | Yes, re-tested in the browser |
| 23 | Dec 8 | P2 | Couldn't find "How did you find me?"; wanted a note from a real person she could look up | Karrie's photo, title and note on the first page; "How did we find you?" shown on the page | Prototype | Yes: P3, "I see Karrie on the front page, so I immediately trust this." |
| 24 | Dec 8 | P2 | "No application forms" clashed with an hour-long podcast and two calls; "What is a card?"; "Why do I have to watch a podcast?" | Simpler intro; card explained; time shown on each step; episode framed as listen or skim | Prototype | Yes, re-tested in the browser |
| 25 | Dec 8 | P2 | Text was too small | Raised small text sizes across the app | Prototype | Yes, re-tested in the browser |
| 26 | Dec 8 | P2 | Match page: "a lot going on," her eye jumped around | Next-step button under the heading; one combined "You both bring" list | Prototype | Yes, re-tested in the browser |
| 27 | Dec 8 | P2 | Thought her note would override Marcus; "not interested? Stop speaking with Elena" wording felt off | Clearer note about who sees the change; link now reads "Not the right fit? Let Marcus know." | Prototype | Yes, re-tested in the browser |
| 28 | Dec 8 | P2 | Went to "Your Introductions" during Task 3; the page didn't serve a purpose | Replaced it with an Episodes page; added a "Next:" status line to the current match | Prototype | Partly: P3 wanted more information on Your Matches |
| 29 | Dec 8 | Self-check after P2 | Going back on the progress bar locked steps I'd already reached | Steps already reached stay clickable, in light purple | Prototype | Yes, re-tested in the browser |
| 30 | Dec 8 | P2 | The brief's deliberate mistake was too subtle to notice | The brief now says the opposite of the tester's working style and personality | Prototype | No: P3 still said it matched him (fixed in row 32) |
| 31 | Dec 8 | P2 | Nobody answers "Who do you think this was designed for?" in terms of mindset | Kept the question the same so answers stay comparable across testers | Interview guide | n/a (no change) |
