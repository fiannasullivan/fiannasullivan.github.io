# Contributing to Katalyzr

Thanks for your interest. Katalyzr is a class prototype and Culminate Strategy Group work, and its code is **all rights reserved** (see [LICENSE](LICENSE)). That means:

- **Bug reports and feedback are welcome** from anyone.
- **Code changes are by invitation only.** Please don't open a pull request unless you've been asked to.

## Reporting a bug or giving feedback

Open an [issue](https://github.com/fiannasullivan/fiannasullivan.github.io/issues) and start the title with `Katalyzr:`. Include:

1. **Which page:** Applicant (`/katalyzr/applicant/`), Homepage (`/katalyzr/home/`) or Hiring Manager (`/katalyzr/hiring-manager/`).
2. **Which step**, as shown in the step menu at the top (for example "5. Psychologist interview").
3. **What you did, what you expected and what happened.**
4. **Your browser and window width.** Katalyzr is desktop-only and needs a window at least 1200px wide.
5. A screenshot, if it helps.

Never put a real password, email address or personal details in an issue.

## If you've been invited to change the code

### Run it locally

There's no build step and nothing to install.

1. Clone the repo: `git clone https://github.com/fiannasullivan/fiannasullivan.github.io.git`
2. From the repo's top folder, start any static server, for example `python3 -m http.server 8000`.
3. Open http://localhost:8000/katalyzr/applicant/ and click **Try it as a guest**.

Opening `index.html` straight from your file system mostly works too, but a local server matches GitHub Pages more closely.

### House rules

- **Plain HTML, CSS and JavaScript only.** No frameworks, bundlers or npm packages.
- **Bump the version** at the end of a file's link in `index.html` (`app.js?v=38` → `?v=39`) whenever you change a CSS or JS file. Otherwise browsers keep showing the old copy.
- **Tailwind classes:** `styles.css` is a compiled Tailwind stylesheet and only has the classes the app already uses. Put new styles as plain CSS at the bottom of `brand.css` instead.
- **Follow [DESIGN.md](DESIGN.md)** for colors, type, wording and layout.
- **Every change needs a reason.** In your pull request, say what prompted it (a tester quote, a bug or a design decision), so it can go into the [changelog](CHANGELOG.md).
- **Privacy:** never add real people's names, emails or passwords to `accounts.js`. Tester logins are anonymous (`guest.101`, and so on), and their passwords are stored only as salted hashes. Use `tools/add-tester.py` to make one.

### Before you open a pull request

Walk through the whole applicant flow as a guest, in a window at least 1200px wide:

1. Sign in, build a card, reveal the match and get past the episode.
2. Book and finish the call with Marcus, then check every point of the Mindset brief and approve it.
3. Book and finish the call with Elena, then go to the homepage.
4. Refresh in the middle of a step and check your place is kept.
5. Check the browser console has no new errors.

Then open a pull request against `main` with a short description and a screenshot of anything that looks different.
