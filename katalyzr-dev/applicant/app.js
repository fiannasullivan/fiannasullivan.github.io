/* Katalyzr prototype — plain-JavaScript port of the v0/Next.js version at katalyzr.vercel.app.
   Same markup and Tailwind classes, so it uses the original compiled stylesheet (styles.css). */
(function () {
  "use strict";

  /* ---------- Data ---------- */
  const STEPS = ["welcome", "build", "waiting", "match", "episode", "psychologist", "hiring-manager", "complete"];
  const STEP_LABELS = {
    welcome: "Welcome",
    build: "Build your card",
    waiting: "Flip to see your match",
    match: "Match reveal",
    episode: "Listen to the introduction",
    psychologist: "Psychologist interview",
    "hiring-manager": "Hiring manager interview",
    complete: "Introduction complete",
  };
  const PROGRESS = ["Invited", "Card complete", "Matched", "Episode listened", "Psychologist interview", "Hiring manager interview"];
  const PROGRESS_STEPS = ["welcome", "build", "match", "episode", "psychologist", "hiring-manager"];

  const EMPTY_APPLICANT = { photo: null, name: "", role: "", skills: [], experienceYears: "", experience: "", values: [], workingStyle: [], personality: [], industry: "" };
  const SAMPLE_APPLICANT = {
    photo: "images/applicant-sample.jpg",
    name: "Jordan Ellis",
    role: "Head of Operations, Lumen Health",
    skills: ["Systems thinking", "Operations", "Team building", "Data analysis", "Negotiation"],
    experienceYears: "11",
    experience: "Scaled two healthtech startups from seed to Series C; built ops teams from 3 to 60.",
    values: ["Candor", "Ownership", "Curiosity", "Craft"],
    workingStyle: ["Async-first", "Written decisions", "Deep work blocks"],
    personality: ["Direct", "Calm under pressure", "Curious"],
    industry: "Health care",
  };
  const MATCH = {
    photo: "images/hiring-manager.jpg",
    name: "Elena Vasquez",
    role: "Chief Operating Officer",
    company: "Halcyon Robotics",
    skills: ["Systems thinking", "Operations", "Product strategy", "Team building", "Go-to-market"],
    experienceYears: "16",
    experience: "Took Halcyon from prototype lab to 400 people across three factories.",
    values: ["Candor", "Ownership", "Craft", "Long-term thinking"],
    workingStyle: ["Async-first", "Written decisions", "High autonomy"],
    personality: ["Direct", "Warm", "Calm under pressure"],
    industry: "Robotics", mindsetKey: "elena",
  };
  const PSYCH = { name: "Dr. Marcus Hale", title: "Talent Psychologist, CSG", credentials: "PhD, organizational psychology", photo: "images/psychologist.jpg" };
  const PODCAST = "Uncommon Operator";
  const HOME_URL = "../home/?stage=introduced"; // the applicant homepage, shown as "introduced"
  const EPISODE_LENGTH = 3494;
  const CHAPTERS = [
    { start: 0, label: "Cold open" },
    { start: 142, label: "From factory floor to COO" },
    { start: 860, label: "Why calm is a competitive advantage" },
    { start: 1720, label: "Hiring for mindset over résumé" },
    { start: 2640, label: "A written-decision culture" },
    { start: 3180, label: "What she looks for in a partner" },
  ];
  const TECH_SKILLS = ["Systems thinking", "Operations", "Product strategy", "Go-to-market", "Marketing strategy", "Brand", "Content and campaigns", "Sales", "Partnerships", "Customer research", "Design", "Data analysis", "Project management", "Finance", "Fundraising", "People and HR", "Engineering leadership"];
  const PERSONAL_SKILLS = ["Team building", "Communication", "Mentoring", "Storytelling", "Negotiation", "Conflict resolution", "Decision-making", "Adaptability", "Public speaking", "Empathy"];
  const VALUES = ["Candor", "Ownership", "Curiosity", "Craft", "Long-term thinking", "Generosity", "Speed", "Humility"];
  const WORKING_STYLES = ["Async-first", "Written decisions", "Deep work blocks", "High autonomy", "Highly collaborative", "In-person energy"];
  const PERSONALITIES = ["Direct", "Warm", "Calm under pressure", "Curious", "Playful", "Restless", "Reflective"];
  const HOW_IT_WORKS = [
    { title: "Tell us how you work", time: "About 5 min", body: "Your card is a one-page snapshot of how you work, not a résumé. Then the work is done. That’s it.", icon: "profile-card" },
    { title: "Meet your match", time: "Your pace", body: "One hiring manager, picked by a person because you think alike. Get to know them through their podcast episode: listen, or skim the transcript and notes.", icon: "hiring-manager" },
    { title: "Two conversations", time: "30 + 45 min", body: "One with Marcus, who helps put how you think into words. Then one with the hiring manager.", icon: "messages-square" },
  ];
  // The person who sends the invitation (shown on the starting page)
  const INVITER = { name: "Karrie Sullivan", title: "CEO, Culminate Strategy Group", photo: "images/karrie-sullivan.jpg" };
  const firstName = (n) => String(n || "").trim().split(/\s+/)[0] || "";

  /* ---------- Testers (katalyzr/accounts.js) ---------- */
  // Each tester signs in with their own login, and sees their own name, invitation code, card and progress.
  const MINDSETS = window.KatalyzrMindsets; // primary and secondary mindset (../mindsets.js)
  const ACC = window.KatalyzrAccounts || { DEMO: "jordan.ellis", find: () => null, check: async () => null, session: () => null, signIn() {}, signOut() {}, key: (b, u) => b + ":" + u, readCard: () => null, writeCard() {}, clearCard() {}, initialsPhoto: () => null };
  const LI = window.KatalyzrLinkedIn || null; // reads LinkedIn's "Save to PDF" (katalyzr/linkedin-pdf.js)
  const DEMO_ACCOUNT = { username: "jordan.ellis", name: "Jordan Ellis", code: "KTZ-0417", demo: true };
  // The signed-in tester (Jordan, the demo applicant, if nobody is signed in)
  const isTester = () => !!me().tester; // HW7 tester logins
  const isDev = () => state.account.signedIn && !!me().dev; // dev logins (accounts.js): page-jump menu and sample shortcuts
  function me() { return ACC.find(state.account.username) || ACC.find(ACC.DEMO) || DEMO_ACCOUNT; }
  const myFirstName = () => firstName(me().name) || firstName(state.applicant && state.applicant.name) || ""; // testers' logins carry no name
  // A tester's card starts with just their name. Jordan's demo card starts blank, as before.
  const freshCard = (acc) => (acc.demo ? { ...EMPTY_APPLICANT, industry: MINDSETS.industryFor(acc.username) } : { ...EMPTY_APPLICANT, name: acc.name, industry: MINDSETS.industryFor(acc.username) });
  // "Fill with sample" and skipping ahead: Jordan gets his sample card; testers keep their own name and get an initials photo
  const sampleFor = (acc) => (acc.demo ? { ...SAMPLE_APPLICANT } : { ...SAMPLE_APPLICANT, name: acc.name, photo: ACC.initialsPhoto(acc.name) || SAMPLE_APPLICANT.photo });
  const INTERVIEWS = {
    psychologist: {
      eyebrow: "Step 5 · First conversation",
      title: `A conversation with ${PSYCH.name}.`,
      description: "Not a test. Marcus will ask what stayed with you from the episode and how you like to work. About 30 minutes.",
      callTitle: "Katalyzr · Psychologist interview",
      remote: { name: PSYCH.name, title: PSYCH.title, photo: PSYCH.photo },
      caption: "“So — what was the first thing you thought when Elena talked about calm being a competitive advantage?”",
      agenda: ["What stayed with you from the episode", "How you make decisions under pressure", "What you need from a manager like Elena"],
      next: "hiring-manager",
    },
    "hiring-manager": {
      eyebrow: "Step 6 · The introduction",
      title: `Now, meet ${firstName(MATCH.name)}.`,
      description: "Marcus will open the call and introduce you both, then step back. One conversation, two people who already share a lot.",
      callTitle: `Katalyzr · Introduction with ${MATCH.name}`,
      remote: { name: MATCH.name, title: `${MATCH.role}, ${MATCH.company}`, photo: "images/hiring-manager-call.jpg" },
      caption: "“Marcus told me you write everything down too. I think we’re going to get along.”",
      agenda: ["A brief introduction from Marcus", "Elena on what she’s building next", "Open conversation"],
      next: "complete",
    },
  };

  /* ---------- Logic ---------- */
  function shared(a, b) {
    const set = new Set(b.map((x) => x.toLowerCase()));
    return a.filter((x) => set.has(x.toLowerCase()));
  }
  function connection(a, m) {
    const skills = shared(a.skills, m.skills), values = shared(a.values, m.values),
      workingStyle = shared(a.workingStyle, m.workingStyle), personality = shared(a.personality, m.personality);
    const hits = skills.length + values.length + workingStyle.length + personality.length;
    const total = m.skills.length + m.values.length + m.workingStyle.length + m.personality.length;
    const score = total === 0 ? 0 : Math.min(97, Math.round(58 + (hits / total) * 45));
    const highlight = new Set([...skills, ...values, ...workingStyle, ...personality].map((x) => x.toLowerCase()));
    return { skills, values, workingStyle, personality, score, highlight };
  }
  function checklist(a) {
    return [
      { label: "Photo", done: !!a.photo },
      { label: "Name & role", done: !!(a.name.trim() && a.role.trim()) },
      { label: "Experience", done: !!(a.experienceYears.trim() && a.experience.trim()) },
      { label: "Key skills", done: a.skills.length >= 2 },
      { label: "Values", done: a.values.length >= 2 },
      { label: "Working style", done: a.workingStyle.length >= 1 },
      { label: "Personality", done: a.personality.length >= 3 },
    ];
  }
  function fmt(sec) {
    const t = Math.max(0, Math.floor(sec)), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = String(t % 60).padStart(2, "0");
    return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
  }

  /* ---------- State ---------- */
  const state = {
    step: "welcome",
    applicant: { ...EMPTY_APPLICANT },
    episodeListened: false,
    furthest: 0, // furthest progress step reached (0–6)
    showErrors: false,
    chipDrafts: {},
    flipped: false, // step 2: has the match card been flipped over?
    modal: null, // "how" (How did you find me?), "optout", "why-psych", or "linkedin" (fill card from LinkedIn)
    linkedin: freshLinkedIn(), // step 1: fill the card from the tester's LinkedIn PDF
    booking: freshBookings(), // steps 5 & 6: the day and time picked for each interview
    optedOut: false, // welcome: applicant declined the invitation
    optOutReason: "",
    photoError: "", // step 1: shown if an uploaded photo can't be read
    // Account page (before the invitation). The password is never saved anywhere: only the username and "signed in".
    account: blankAccount(),
    player: { time: 0, playing: false, speed: 1, chaptersOpen: false },
    call: { joined: false, ended: false, seconds: 0, mic: true, cam: true, captions: true },
    brief: { approved: false, editing: false, note: "", noteSent: false, ready: false, checks: {} }, // step 5: the Mindset brief the applicant approves
  };
  function blankAccount() { return { signedIn: false, username: "", password: "", confirm: "", show: false, errors: {}, checking: false }; }
  function freshLinkedIn() { return { url: "", status: "idle", error: "", imported: false, result: null }; }
  function freshBookings() {
    // options (hiring manager call only): the 3 times you offer; the hiring manager picks one (date + time)
    const blank = () => ({ month: null, date: null, time: null, confirmed: false, skipped: false, options: [] });
    return { psychologist: blank(), "hiring-manager": blank() };
  }
  let timers = [];
  const clearTimers = () => { timers.forEach((t) => clearInterval(t)); timers = []; };

  /* ---------- Saving progress (so a refresh doesn't send you back to the start) ---------- */
  // Prototype: progress is kept in this browser's localStorage (ACC.STORE), separately for each tester.
  // The card itself is shared with the homepage (KatalyzrAccounts.readCard / writeCard).
  // A real build would save both to the account.
  const SAVE_BASE = "katalyzr-invite-v1";
  const saveKey = () => ACC.key(SAVE_BASE, me().username);
  const str = (v) => (typeof v === "string" ? v : v == null ? "" : String(v));
  const strList = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()) : []);
  // Turns anything (old saves, half-filled cards, bad data) into a card the screens can safely draw
  function cleanApplicant(a) {
    a = a && typeof a === "object" ? a : {};
    return {
      photo: typeof a.photo === "string" && a.photo ? a.photo : null,
      name: str(a.name), role: str(a.role), company: str(a.company),
      experienceYears: str(a.experienceYears), experience: str(a.experience),
      skills: strList(a.skills), customPersonalSkills: strList(a.customPersonalSkills),
      values: strList(a.values), workingStyle: strList(a.workingStyle), personality: strList(a.personality),
      industry: str(a.industry), linkedinUrl: str(a.linkedinUrl),
    };
  }
  function saveProgress() {
    try { writeProgress(); } catch (e) { console.warn("Katalyzr: couldn't save progress", e); }
  }
  function writeProgress() {
    if (!state.account.signedIn) return; // nothing to save before someone signs in
    ACC.writeCard(me().username, state.applicant);
    const data = {
      step: state.step, episodeListened: state.episodeListened, flipped: state.flipped, furthest: state.furthest,
      linkedin: { url: state.linkedin.url, imported: state.linkedin.imported, result: state.linkedin.result },
      booking: state.booking, optedOut: state.optedOut, optOutReason: state.optOutReason,
      brief: { approved: state.brief.approved, note: state.brief.note, noteSent: state.brief.noteSent, ready: state.brief.ready, checks: state.brief.checks },
      callEnded: state.call.ended, episodeTime: state.player.time,
    };
    try { ACC.STORE.setItem(saveKey(), JSON.stringify(data)); } catch (e) { /* storage unavailable */ }
  }
  // Loads the signed-in tester's card and progress. Returns true if they had saved progress.
  function loadProgress() {
    const saved = ACC.readCard(me().username);
    state.applicant = saved ? cleanApplicant(saved) : freshCard(me());
    let d;
    try { d = JSON.parse(ACC.STORE.getItem(saveKey())); } catch (e) { d = null; }
    if (!d || typeof d !== "object") return false;
    try {
      if (STEPS.includes(d.step)) state.step = d.step;
      state.episodeListened = d.episodeListened === true;
      state.furthest = Number.isInteger(d.furthest) ? Math.max(0, Math.min(6, d.furthest)) : 0;
      state.flipped = d.flipped === true;
      if (d.linkedin && typeof d.linkedin === "object") {
        const r = d.linkedin.result && typeof d.linkedin.result === "object" ? d.linkedin.result : null;
        state.linkedin = { ...freshLinkedIn(), url: str(d.linkedin.url), imported: d.linkedin.imported === true, result: r ? { filled: strList(r.filled), missing: strList(r.missing), notes: strList(r.notes) } : null };
      }
      if (d.booking && typeof d.booking === "object") {
        for (const k of ["psychologist", "hiring-manager"]) {
          const b = d.booking[k];
          if (!b || typeof b !== "object") continue;
          const okDate = typeof b.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.date), okTime = SLOT_TIMES.includes(b.time);
          const options = Array.isArray(b.options) ? b.options.filter((o) => o && typeof o.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.date) && SLOT_TIMES.includes(o.time)).slice(0, 3).map((o) => ({ date: o.date, time: o.time })) : [];
          state.booking[k] = { month: typeof b.month === "string" ? b.month : null, date: okDate ? b.date : null, time: okTime ? b.time : null, confirmed: b.confirmed === true && okDate && okTime, skipped: b.skipped === true, options };
        }
      }
      // Coming back on a later day: times that have passed and were never booked can't be used any more
      for (const b of Object.values(state.booking)) if (!b.confirmed) {
        if (b.date && !isUpcoming(b.date)) { b.date = null; b.time = null; }
        b.options = b.options.filter((o) => isUpcoming(o.date));
      }
      state.optedOut = d.optedOut === true;
      state.optOutReason = str(d.optOutReason);
      if (d.brief && typeof d.brief === "object") state.brief = { approved: d.brief.approved === true, editing: false, note: str(d.brief.note), noteSent: d.brief.noteSent === true, ready: d.brief.ready === true || d.brief.approved === true, checks: cleanChecks(d.brief.checks) };
      state.call.ended = d.callEnded === true && state.step === "psychologist";
      const t = Number(d.episodeTime);
      if (state.step === "episode" && t > 0) state.player.time = Math.min(EPISODE_LENGTH, t);
    } catch (e) {
      console.warn("Katalyzr: couldn't restore saved progress, starting fresh.", e);
    }
    return true;
  }
  // Saved answers to "Does it sound like you?" on the Mindset brief: { "0": "yes" | "no", ... }
  function cleanChecks(c) {
    const out = {};
    if (c && typeof c === "object") for (const k of ["0", "1", "2"]) if (c[k] === "yes" || c[k] === "no") out[k] = c[k];
    return out;
  }
  function clearProgress() { try { ACC.STORE.removeItem(saveKey()); } catch (e) { /* storage unavailable */ } }

  function goTo(step) {
    const idx = STEPS.indexOf(step);
    if (idx > STEPS.indexOf("build") && !checklist(state.applicant).every((c) => c.done)) {
      const filled = Object.fromEntries(Object.entries(state.applicant).filter(([, v]) => (Array.isArray(v) ? v.length > 0 : !!v)));
      state.applicant = cleanApplicant({ ...sampleFor(me()), ...filled });
    }
    state.episodeListened = idx > STEPS.indexOf("episode") || state.furthest >= 4;
    // Dev logins: jumping to or past a call books it (so "Join video call" works right away), and jumping past
    // the psychologist approves the brief, so every page has what it needs. "Change date" still opens the calendar.
    if (isDev() && idx >= STEPS.indexOf("psychologist")) devBook("psychologist");
    if (isDev() && idx > STEPS.indexOf("psychologist")) state.brief = { ...state.brief, ready: true, approved: true, editing: false };
    if (isDev() && idx >= STEPS.indexOf("hiring-manager")) devBook("hiring-manager");
    state.step = step;
    state.showErrors = false;
    state.chipDrafts = {};
    state.flipped = false;
    state.modal = null;
    state.player = { time: 0, playing: false, speed: 1, chaptersOpen: false };
    state.call = { joined: false, ended: false, seconds: 0, mic: true, cam: true, captions: true };
    clearTimers();
    render(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
    startStepTimers();
  }
  // Dev logins: book the first open slot for a call that hasn't been booked yet
  function devBook(kind) {
    const b = state.booking[kind];
    if (b.confirmed) return;
    if (kind === "hiring-manager") { // offer 3 times on different days; the hiring manager picks the first
      const { start, end } = bookingWindow(kind);
      b.options = [];
      for (const d = new Date(start); d <= end && b.options.length < 3; d.setDate(d.getDate() + 1)) { const t = slotsFor(kind, ymd(d)); if (t.length) b.options.push({ date: ymd(d), time: t[0] }); }
      return sendOptions();
    }
    const { start, end } = bookingWindow(kind);
    for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const times = slotsFor(kind, ymd(d));
      if (times.length) { Object.assign(b, { month: ymd(new Date(d.getFullYear(), d.getMonth(), 1)), date: ymd(d), time: times[0], confirmed: true }); return; }
    }
  }
  function updateApplicant(patch) { state.applicant = { ...state.applicant, ...patch }; render(); }
  // Puts the invitation back at the start (keepCard: keep the tester's card, e.g. "Back to the first match")
  function freshJourney(keepCard) {
    state.step = "welcome"; state.flipped = false; state.optedOut = false; state.optOutReason = ""; state.episodeListened = false; state.furthest = 0;
    state.brief = { approved: false, editing: false, note: "", noteSent: false, ready: false, checks: {} };
    state.booking = freshBookings(); state.modal = null;
    if (!keepCard) { state.applicant = freshCard(me()); state.linkedin = freshLinkedIn(); }
  }
  // "Restart prototype" / "Start over": the same tester starts again with a fresh card, still signed in
  function restart() { clearProgress(); MINDSETS.clearRequest(me().username); freshJourney(false); goTo("welcome"); }
  function signOut() {
    saveProgress();
    ACC.signOut();
    state.account = blankAccount();
    freshJourney(false);
    state.applicant = { ...EMPTY_APPLICANT };
    clearTimers();
    render(true);
  }

  /* ---------- Helpers ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cx = (...a) => a.filter(Boolean).join(" ");
  let animate = false;
  const anim = (cls) => (animate ? cls : "");

  // Minimal stand-in for tailwind-merge: later classes replace earlier ones from the same group.
  function merge(cls) {
    const groupOf = (t) => {
      if (t.includes(":")) return null;
      let m = t.match(/^(h|w|px|py|gap|rounded)(-|$)/);
      if (m) return m[1];
      if (/^text-(xs|sm|base|lg|xl|\dxl|\[)/.test(t)) return "font-size";
      return null;
    };
    const out = [];
    cls.split(/\s+/).filter(Boolean).forEach((t) => {
      const g = groupOf(t);
      if (g) for (let i = out.length - 1; i >= 0; i--) if (groupOf(out[i]) === g) out.splice(i, 1);
      out.push(t);
    });
    return out.join(" ");
  }
  const BTN_BASE = "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
  const BTN_VARIANT = {
    default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
    outline: "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground",
  };
  const BTN_SIZE = {
    default: "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
    lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
  };
  function button({ variant = "default", size = "default", className = "", attrs = "", content }) {
    return `<button type="button" data-slot="button" class="${merge(cx(BTN_BASE, BTN_VARIANT[variant], BTN_SIZE[size], className))}" ${attrs}>${content}</button>`;
  }

  /* ---------- Icons (lucide) ---------- */
  const ICONS = {
    "arrow-left": '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    sparkles: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
    upload: '<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    camera: '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/><circle cx="12" cy="13" r="3"/>',
    "rotate-ccw": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    "rotate-cw": '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
    headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    pause: '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>',
    play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
    "calendar-check": '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    video: '<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    "video-off": '<path d="M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196"/><path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"/><path d="m2 2 20 20"/>',
    captions: '<rect width="18" height="14" x="3" y="5" rx="2" ry="2"/><path d="M7 15h4M15 15h2M7 11h2M13 11h4"/>',
    mic: '<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
    "mic-off": '<path d="M12 19v3"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M16.95 16.95A7 7 0 0 1 5 12v-2"/><path d="M18.89 13.23A7 7 0 0 0 19 12v-2"/><path d="m2 2 20 20"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/>',
    "phone-off": '<path d="M10.1 13.9a14 14 0 0 0 3.732 2.668 1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2 18 18 0 0 1-12.728-5.272"/><path d="M22 2 2 22"/><path d="M4.76 13.582A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 .244.473"/>',
    // Custom: hiring manager — a person holding a clipboard (drawn in the Lucide style)
    "hiring-manager": '<circle cx="8" cy="6" r="3.5"/><path d="M2 21v-1.5A5.5 5.5 0 0 1 7.5 14H11"/><rect x="13" y="11" width="8" height="10.5" rx="1.5"/><path d="M15.5 10.5h3"/><path d="M15.5 15h3"/><path d="M15.5 18h3"/>',
    // Custom: profile card — a 16:9 sheet of paper (folded corner) with a person in the middle
    "profile-card": '<path d="M4 6.375h13.5L22 10.875v4.75a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.25a2 2 0 0 1 2-2z"/><path d="M17.5 6.375v3a1.5 1.5 0 0 0 1.5 1.5h3"/><circle cx="12" cy="10.4" r="2.1"/><path d="M8.6 15.6a3.4 3.4 0 0 1 6.8 0"/>',
    "messages-square": '<path d="M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/><path d="M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1"/>',
    "mail-open": '<path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z"/><path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10"/>',
    "file-text": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    "notebook-pen": '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    "user-round": '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    "briefcase-business": '<path d="M12 12h.01"/><path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M22 13a18.15 18.15 0 0 1-20 0"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>',
    lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    search: '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>',
    handshake: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
    brain: '<path d="M12 18V5"/><path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"/><path d="M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294"/><path d="M17.996 5.125a4 4 0 0 1 2.526 5.77"/><path d="M18 18a4 4 0 0 0 2-7.465"/><path d="M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517"/><path d="M6 18a4 4 0 0 1-2-7.465"/><path d="M6.004 5.125a4 4 0 0 0-2.526 5.77"/>',
    "party-popper": '<path d="M5.8 11.3 2 22l10.7-3.79"/><path d="M4 3h.01"/><path d="M22 8h.01"/><path d="M15 2h.01"/><path d="M22 20h.01"/><path d="m22 2-2.24.75a2.9 2.9 0 0 0-1.96 3.12c.1.86-.57 1.63-1.45 1.63h-.38c-.86 0-1.6.6-1.76 1.44L14 10"/><path d="m22 13-.82-.33c-.86-.34-1.82.2-1.98 1.11c-.11.7-.72 1.22-1.43 1.22H17"/><path d="m11 2 .33.82c.34.86-.2 1.82-1.11 1.98C9.52 4.9 9 5.52 9 6.23V7"/><path d="M11 13c1.93 1.93 2.83 4.17 2 5-.83.83-3.07-.07-5-2-1.93-1.93-2.83-4.17-2-5 .83-.83 3.07.07 5 2Z"/>',
    puzzle: '<path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z"/>',
    heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
    smile: '<path d="M15 10V9"/><path d="M16.472 15a6 6 0 0 1-8.943 0"/><path d="M9 10V9"/><circle cx="12" cy="12" r="10"/>',
    ear: '<path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    "shield-check": '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    "circle-help": '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    "circle-check": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    "log-out": '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
    house: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    settings: '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>',
    // Custom: LinkedIn-style "in" badge
    linkedin: '<rect x="2.5" y="2.5" width="19" height="19" rx="4"/><path d="M8 11v6"/><path d="M8 7.5v.01"/><path d="M12 17v-6"/><path d="M12 13.5a2.5 2.5 0 0 1 5 0V17"/>',
    "chevron-left": '<path d="m15 18-6-6 6-6"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    "list-checks": '<path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/>',
  };
  const icon = (name, cls = "") =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cx("lucide lucide-" + name, cls)}" aria-hidden="true">${ICONS[name]}</svg>`;

  // CSG logo mark (from culminatestrategy.com), drawn in currentColor
  const CSG_MARK = '<svg class="csg-logo" viewBox="12 12 83 87" fill="currentColor" aria-hidden="true"><path d="M88.2294 76.422C86.4259 79.2256 84.2551 81.809 81.8027 84.069C80.234 80.7079 78.0577 77.7398 75.4471 75.2555C80.2773 70.3397 83.2049 63.9559 83.7422 57.0278L83.9213 54.7017L59.9854 54.6862C57.598 54.6834 55.6612 56.619 55.6584 59.0055L79.1427 59.0191C78.2633 64.1478 75.806 68.8205 72.0791 72.5001C67.2981 69.1411 61.5248 67.1907 55.4034 67.1526C48.6359 67.1526 43.186 61.3902 43.706 54.5139C44.0898 49.4396 47.8171 45.0835 52.7859 43.9783C55.9592 43.2733 59.1355 43.8831 61.708 45.5265C63.5883 46.7292 66.0274 46.5821 67.741 45.1535C63.8531 40.4857 57.6524 38.3455 51.5044 39.8369C45.191 41.3693 40.3781 46.7428 39.5034 53.1808C38.1723 62.959 45.715 71.3633 55.2155 71.4722V71.4741C65.903 71.4741 75.413 78.2598 78.8821 88.3638L79.8724 91.2513L82.2662 89.3563C87.221 85.4369 91.3334 80.3844 94.1523 74.7475C92.04 73.6916 89.5068 74.438 88.2294 76.422Z"/><path d="M54.4907 79.7455C40.4509 79.7455 29.0742 68.1162 29.488 53.9838C29.8451 41.7951 39.1696 31.4652 51.263 29.9216C58.5299 28.9926 65.63 31.2373 70.9516 35.8953C72.6876 37.4173 75.2688 37.4466 77.041 35.9698C70.4966 28.1103 60.3701 24.1708 50.0312 25.7277C36.2015 27.81 25.6815 39.6703 25.1752 53.6449C24.5717 70.3153 37.9555 84.0676 54.4907 84.0676C59.9719 84.0676 64.5929 87.7745 65.8696 92.9355C62.5044 93.8674 59.0186 94.3369 55.4829 94.3369C33.5909 94.3369 15.8646 76.1607 16.6037 54.1055C17.2679 34.2388 33.148 17.8438 52.9875 16.6096C67.3935 15.7141 80.6913 22.6196 88.2456 34.4562C89.5111 36.4402 92.0478 37.1748 94.1524 36.1239C86.6114 21.0537 71.3056 11.815 54.4072 12.2241C31.0954 12.7872 12.2433 32.1453 12.259 55.462C12.2726 79.285 31.6581 98.659 55.4829 98.659C60.1012 98.659 64.6446 97.9352 68.9914 96.5049L70.6324 95.9643L70.4673 94.2444C69.672 85.9778 62.8025 79.7455 54.4907 79.7455Z"/></svg>';

  /* ---------- Shared components ---------- */
  // Round pink tile holding an icon (used in lists and section headings)
  const iconTile = (name, size = "size-10") =>
    `<span class="${cx("flex shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground", size)}">${icon(name, "size-5")}</span>`;
  // Icon shown next to each page's eyebrow label
  const STEP_ICONS = { build: "profile-card", waiting: "sparkles", match: "handshake", episode: "headphones", psychologist: "brain", "hiring-manager": "hiring-manager", complete: "party-popper" };
  function pageHeading({ eyebrow, title, description }) {
    const ic = STEP_ICONS[state.step];
    return `<div class="mb-8 max-w-2xl">
      <p class="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">${ic ? icon(ic, "size-4") : ""}${esc(eyebrow)}</p>
      <h1 class="font-serif text-5xl leading-[1.05] text-balance">${title}</h1>
      ${description ? `<p class="mt-3 text-base leading-relaxed text-muted-foreground text-pretty">${esc(description)}</p>` : ""}
    </div>`;
  }
  function threeColumns(left, middle, right) {
    return `<div class="grid grid-cols-[minmax(0,360px)_minmax(0,1fr)_minmax(0,360px)] items-start gap-8">
      <div>${left}</div><div class="self-stretch">${middle}</div><div>${right}</div></div>`;
  }
  function avatar(p, cls) {
    const initials = (p.name || "").split(" ").filter(Boolean).slice(0, 2).map((w) => (w[0] || "").toUpperCase()).join("") || "?";
    return `<div class="${cx("shrink-0 overflow-hidden bg-muted", cls)}">${
      p.photo ? `<img src="${esc(p.photo)}" alt="" class="size-full object-cover" data-fallback="${esc(initials)}">`
        : `<div class="flex size-full items-center justify-center font-medium text-muted-foreground">${esc(initials)}</div>`
    }</div>`;
  }
  function chip(label, isShared) {
    return `<li class="${cx("rounded-full border px-2.5 py-0.5 text-xs transition-colors", isShared ? "border-brass/60 bg-accent text-accent-foreground" : "bg-secondary/60 text-secondary-foreground")}">${isShared ? '<span class="sr-only">Shared: </span>' : ""}${esc(label)}</li>`;
  }
  const TRAIT_ICONS = { "Key skills": "puzzle", Values: "heart", "Working style": "compass", Personality: "smile" };
  const labelIcon = (title) => (TRAIT_ICONS[title] ? icon(TRAIT_ICONS[title], "size-3.5 text-brass") : "");
  function traitList(title, items, highlight, editing) {
    if (items.length === 0 && !editing) return "";
    return `<div>
      <p class="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">${labelIcon(title)}${esc(title)}</p>
      <ul class="flex flex-wrap gap-1.5">${
        items.length === 0 ? '<li class="rounded-full border border-dashed px-2.5 py-0.5 text-xs text-muted-foreground/70">Not added yet</li>'
          : items.map((i) => chip(i, highlight && highlight.has(i.toLowerCase()))).join("")
      }</ul></div>`;
  }
  function profileCard(p, { label, variant = "full", highlight, editing = false, footer = "", className = "" }) {
    const sub = [p.role, p.company].filter(Boolean).join(" · ");
    if (variant === "compact") {
      return `<article aria-label="${esc(label)}: ${esc(p.name)}" class="${cx("flex items-center gap-3 rounded-xl border bg-card p-3 shadow-sm", anim("animate-in fade-in slide-in-from-left-4 duration-500"), className)}">
        ${avatar(p, "size-12 rounded-lg text-sm")}
        <div class="min-w-0">
          <p class="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">${esc(label)}</p>
          <p class="truncate font-serif text-xl leading-tight">${esc(p.name)}</p>
          <p class="truncate text-xs text-muted-foreground">${esc(sub)}</p>
        </div></article>`;
    }
    const showExp = p.experienceYears || p.experience || editing;
    return `<article aria-label="${esc(label)}: ${esc(p.name || "Your card")}" class="${cx("flex w-full flex-col overflow-hidden rounded-2xl border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(60,40,10,0.18)]", className)}">
      <div class="relative aspect-[4/3] w-full bg-muted">
        ${p.photo ? `<img src="${esc(p.photo)}" alt="Portrait of ${esc(p.name)}" class="size-full object-cover" data-fallback="Photo unavailable">`
          : `<div class="flex size-full flex-col items-center justify-center gap-2 text-muted-foreground">${icon("camera", "size-6")}<span class="text-xs">${editing ? "Add a photo" : "No photo"}</span></div>`}
        <span class="absolute left-3 top-3 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-foreground backdrop-blur">${esc(label)}</span>
      </div>
      <div class="flex flex-col gap-4 p-5">
        <header>
          <h3 class="${cx("font-serif text-3xl leading-tight", !p.name && "text-muted-foreground/60")}">${esc(p.name || "Your name")}</h3>
          <p class="${cx("text-sm text-muted-foreground", !sub && "italic opacity-60")}">${esc(sub || "Current role")}</p>
          ${p.industry || editing ? `<p class="${cx("text-sm text-muted-foreground", !p.industry && "italic opacity-60")}">${esc(p.industry || "Industry")}</p>` : ""}
          ${showExp ? `<p class="${cx("mt-2 text-sm leading-relaxed text-pretty", !p.experience && "text-muted-foreground/60 italic")}">${
            p.experienceYears ? `<span class="font-medium text-foreground not-italic">${esc(p.experienceYears)} yrs · </span>` : ""
          }${esc(p.experience || "Your experience in a sentence")}</p>` : ""}
        </header>
        ${MINDSETS.onCard(p, me().username)}
        ${traitList("Key skills", p.skills, highlight, editing)}
        ${traitList("Values", p.values, highlight, editing)}
        ${traitList("Working style", p.workingStyle, highlight, editing)}
        ${traitList("Personality", p.personality, highlight, editing)}
      </div>
      ${footer}
    </article>`;
  }
  function connectionPanel(c, children) {
    const traits = [...c.workingStyle, ...c.personality];
    const circ = 2 * Math.PI * 44;
    const box = (title, items, ic) => `<div class="rounded-xl border bg-card/70 p-3">
      <p class="mb-2 flex items-center justify-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">${icon(ic, "size-3.5 text-brass")}${esc(title)} · ${items.length}</p>
      ${items.length > 0 ? `<ul class="flex flex-wrap justify-center gap-1.5">${items.map((i) => chip(i, true)).join("")}</ul>`
        : '<p class="text-xs text-muted-foreground">Complementary rather than shared</p>'}</div>`;
    return `<section aria-labelledby="connection-heading" class="relative flex h-full flex-col items-center px-2 pt-10 text-center">
      <div aria-hidden="true" class="absolute inset-x-0 top-[132px] flex items-center">
        <span class="size-2 rounded-full bg-brass"></span>
        <span class="h-px flex-1 bg-gradient-to-r from-brass to-transparent"></span>
        <span class="h-px flex-1 bg-gradient-to-l from-brass to-transparent"></span>
        <span class="size-2 rounded-full bg-brass"></span>
      </div>
      <h2 id="connection-heading" class="text-xs font-medium uppercase tracking-[0.18em] text-primary">What you share</h2>
      <div class="relative mt-5 flex size-28 items-center justify-center rounded-full bg-background">
        <svg viewBox="0 0 100 100" class="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r="44" class="fill-none stroke-border" stroke-width="4"></circle>
          <circle cx="50" cy="50" r="44" class="fill-none stroke-primary transition-[stroke-dashoffset] duration-1000" stroke-width="4" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - c.score / 100)}"></circle>
        </svg>
        <div>
          <p class="font-serif text-4xl leading-none">${c.score}%</p>
          <p class="mt-1 text-[10px] uppercase tracking-[0.14em] text-muted-foreground">Mindset fit</p>
        </div>
      </div>
      <div class="mt-8 w-full max-w-xs">
        ${box("You both bring", [...c.skills, ...c.values, ...traits], "sparkles")}
      </div>
      ${children ? `<div class="mt-8 w-full max-w-xs">${children}</div>` : ""}
    </section>`;
  }
  function goBetween(live, className) {
    return `<div class="${cx("inline-flex items-center gap-3 rounded-full border border-brass/50 bg-card py-1.5 pl-1.5 pr-4 shadow-sm", className)}">
      <div class="relative">${avatar(PSYCH, "size-10 rounded-full")}${live ? `<span class="absolute -right-0.5 -top-0.5 flex size-3"><span class="absolute inline-flex size-full animate-ping rounded-full bg-primary/60"></span><span class="relative inline-flex size-3 rounded-full border-2 border-card bg-primary"></span></span>` : ""}</div>
      <div class="text-left"><p class="text-sm font-medium leading-tight">${esc(PSYCH.name)}</p><p class="text-xs text-muted-foreground">Your advocate · CSG</p></div>
    </div>`;
  }

  /* ---------- Layout ---------- */
  function progressStage() {
    switch (state.step) {
      case "welcome": case "build": return 1;
      case "waiting": return 2;
      case "match": return 3;
      case "episode": return state.episodeListened ? 4 : 3;
      case "psychologist": return 4;
      case "hiring-manager": return 5;
      case "complete": return 6;
    }
  }
  function progressNav() {
    const s = progressStage();
    if (s > state.furthest) state.furthest = s; // remember the furthest step reached, so going back doesn't lock later steps
    const visitedAhead = (i) => i > s && i <= state.furthest && i < PROGRESS.length;
    const canGoBack = (i) => (i < s || visitedAhead(i) || (i === s && state.furthest > s)) && PROGRESS_STEPS[i] !== state.step;
    const anyBack = PROGRESS.some((_, i) => canGoBack(i));
    const items = PROGRESS.map((label, i) => {
      const status = i < s ? "done" : i === s ? "current" : visitedAhead(i) ? "visited" : "upcoming";
      const back = canGoBack(i);
      const dot = `<span class="${cx("flex size-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-medium transition-colors",
        status === "done" && "border-primary bg-primary text-primary-foreground",
        status === "current" && "border-brass bg-accent text-accent-foreground ring-4 ring-accent/60",
        status === "upcoming" && "bg-card text-muted-foreground",
        status === "visited" && "k-step-visited")}">${
        status === "done" || status === "visited" ? icon("check", cx("size-3.5", back && "group-hover:hidden group-focus-visible:hidden")) + (back ? icon("arrow-left", "hidden size-3.5 group-hover:block group-focus-visible:block") : "") : i + 1
      }</span>`;
      const text = `<span class="${cx("whitespace-nowrap text-xs", status === "upcoming" ? "text-muted-foreground" : "font-medium text-foreground",
        back && "text-primary underline decoration-primary/40 decoration-dotted underline-offset-4 group-hover:decoration-solid group-hover:decoration-primary")}">${esc(label)}<span class="sr-only"> (${status})</span></span>`;
      return `<li class="flex flex-1 items-center last:flex-none">${
        back ? `<button type="button" data-action="goto" data-step="${PROGRESS_STEPS[i]}" title="${status === "visited" ? "Skip ahead to" : "Go back to"} ${esc(label)}" class="group -mx-2 -my-1 flex cursor-pointer items-center gap-2 rounded-full px-2 py-1 transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">${dot}${text}</button>`
          : `<div class="flex items-center gap-2"${status === "current" ? ' aria-current="step"' : ""}>${dot}${text}</div>`
      }${i < PROGRESS.length - 1 ? `<span aria-hidden="true" class="${cx("mx-3 h-px flex-1 transition-colors", i < s ? "bg-primary" : i < state.furthest ? "k-line-visited" : "bg-border")}"></span>` : ""}</li>`;
    }).join("");
    return `<nav aria-label="Your progress" class="border-t bg-card">
      ${anyBack ? `<p class="mx-auto flex max-w-6xl items-center gap-1.5 px-8 pt-3 text-xs font-medium text-primary">${icon("arrow-left", "size-3.5")}Click any step you’ve already reached to jump to it</p>` : ""}
      <ol class="${cx("mx-auto flex max-w-6xl items-center px-8 pb-4", anyBack ? "pt-2" : "pt-4")}">${items}</ol></nav>`;
  }
  function shell(content) {
    const onAccount = !state.account.signedIn;
    const prev = onAccount ? null : STEPS[STEPS.indexOf(state.step) - 1];
    return `<div class="flex min-h-screen min-w-[1200px] flex-col">
      <header class="csg-header border-b"><div class="mx-auto flex max-w-7xl items-center justify-between px-8 py-4">
        <div class="flex items-center gap-3">${CSG_MARK}<span class="font-serif text-2xl tracking-tight">Katalyzr</span><span class="text-xs text-muted-foreground">by Culminate Strategy Group</span></div>
        <div class="flex items-center gap-4">
          <span class="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">${icon("lock", "size-3")}${onAccount ? "Invite only" : "Private invitation · " + esc(me().code || "")}</span>
          ${onAccount ? "" : `<button type="button" data-action="sign-out" class="flex items-center gap-1.5 text-xs text-muted-foreground underline decoration-dotted underline-offset-4 hover:text-foreground" title="Signed in as ${esc(me().username)}">${icon("log-out", "size-3.5")}Sign out</button>`}
          ${!isDev() ? "" : `<label class="k-dev-menu flex items-center gap-2 text-xs text-muted-foreground"><span>Dev · jump to</span>
            <select id="step-select" class="rounded-md border bg-card px-2 py-1 text-xs text-foreground">${
              STEPS.map((s, i) => `<option value="${s}"${s === state.step ? " selected" : ""}>${i}. ${esc(STEP_LABELS[s])}</option>`).join("")
            }</select></label>`}
        </div></div></header>
      <main class="flex flex-1 flex-col"><div class="${cx("mx-auto w-full max-w-7xl flex-1 px-8 py-10", anim("animate-in fade-in duration-500"))}">
        ${prev ? `<button type="button" data-action="goto" data-step="${prev}" class="group mb-6 inline-flex items-center gap-2 rounded-full border-2 border-primary/50 bg-card px-4 py-2 text-sm font-medium text-primary shadow-sm transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">${icon("arrow-left", "size-4 transition-transform group-hover:-translate-x-0.5")}Back to ${esc(STEP_LABELS[prev])}</button>` : ""}
        ${content}
      </div></main>
      ${onAccount || (state.optedOut && state.step === "welcome") ? "" : `<div class="sticky bottom-0 z-10">${progressNav()}</div>`}
    </div>`;
  }

  /* ---------- Screens ---------- */
  /* ---------- Sign in (the start page for everyone, before the personal invitation) ---------- */
  // Each invitation email explains who Culminate is and gives a username + password. Signing in with them
  // opens that person's personal invitation. Applicant logins live in katalyzr/accounts.js (one per tester).
  // The same sign-in page is used by applicants and hiring managers: the login says which one you are.
  // Every login (applicants and hiring managers) is in katalyzr/accounts.js, stored as a salted hash.
  const THIS_ROLE = "applicant";
  const MANAGER_URL = "../hiring-manager/";
  const NEXT_HOME = new URLSearchParams(location.search).get("next") === "home"; // came from the homepage to sign in
  const HANDOFF_KEY = "katalyzr-signin-handoff"; // passes a sign-in to the other prototype for a moment
  function signInProblems(acc) {
    const e = {};
    if (!acc.username.trim()) e.username = "Enter the username from your invitation email.";
    if (!acc.password) e.password = "Enter the password from your invitation email.";
    return e;
  }
  // If someone signed in on the other prototype's page with a login for this one, pick it up
  function takeHandoff() {
    try {
      const h = JSON.parse(sessionStorage.getItem(HANDOFF_KEY));
      sessionStorage.removeItem(HANDOFF_KEY);
      if (h && h.role === THIS_ROLE && Date.now() - h.at < 120000 && ACC.find(h.username)) {
        state.account = { ...blankAccount(), signedIn: true, username: ACC.find(h.username).username };
        ACC.signIn(state.account.username);
        freshJourney(true);
        loadProgress();
        return true;
      }
    } catch (e) { /* storage unavailable */ }
    return false;
  }
  function accountScreen() {
    const acc = state.account, err = acc.errors || {}, type = acc.show ? "text" : "password";
    const fieldErr = (k) => (err[k] ? `<p class="text-sm" role="alert" style="color:var(--csg-coral-deep)">${esc(err[k])}</p>` : "");
    const step = (n, title, text) => `<li class="flex gap-4"><span class="k-step-n">${n}</span><div><p class="font-medium">${title}</p><p class="text-sm text-muted-foreground">${text}</p></div></li>`;
    return `<div class="grid grid-cols-[1.1fr_1fr] items-center gap-16 py-6">
      <section aria-labelledby="account-heading">
        <p class="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">${icon("handshake", "size-4")}From Culminate Strategy Group</p>
        <h1 id="account-heading" class="font-serif text-6xl leading-[1.05] text-balance">Welcome to Katalyzr.</h1>
        <p class="mt-6 max-w-xl text-lg leading-relaxed text-pretty">Katalyzr is how Culminate Strategy Group introduces a few hand-picked people to hiring managers who think the way they do. You’re here because you were invited.</p>
        <p class="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty">It’s invite only, so sign in with the username and password from your invitation email.</p>
        <ol class="mt-8 flex max-w-md flex-col gap-5">
          ${step(1, "Find your invitation email", "It’s from Culminate Strategy Group, and it explains who we are and why you’re hearing from us.")}
          ${step(2, "Sign in with the details it gave you", "Your username and password are in the email.")}
          ${step(3, "See your personal invitation", "Once you’re in, we’ll tell you more: why we reached out to you, who you’ll meet, and what happens next.")}
        </ol>
      </section>
      <form id="account-form" class="flex flex-col gap-5 rounded-2xl border bg-card p-8 shadow-sm" novalidate>
        <div>
          <h2 class="font-serif text-3xl leading-tight">Sign in</h2>
          <p class="mt-1 text-sm text-muted-foreground">Use the details from your Katalyzr invitation email.</p>
        </div>
        ${err.form ? `<div class="k-error-box" role="alert">${icon("circle-help", "size-5")}<div><p class="text-sm">${esc(err.form)}</p></div></div>` : ""}
        <div class="flex flex-col gap-1.5">
          <label for="acc-username" class="text-sm font-medium">Username</label>
          <input id="acc-username" data-acc="username" autocomplete="username" value="${esc(acc.username)}"${err.username || err.form ? ' aria-invalid="true"' : ""} class="${cx(INPUT, (err.username || err.form) && INVALID)}">
          ${fieldErr("username")}
        </div>
        <div class="flex flex-col gap-1.5">
          <label for="acc-password" class="text-sm font-medium">Password</label>
          <div class="k-pw"><input id="acc-password" data-acc="password" type="${type}" autocomplete="current-password" value="${esc(acc.password)}"${err.password || err.form ? ' aria-invalid="true"' : ""} class="${cx(INPUT, (err.password || err.form) && INVALID)}">
            <button type="button" data-action="acc-show" class="k-pw-toggle" aria-label="${acc.show ? "Hide password" : "Show password"}">${icon("eye", "size-4")}${acc.show ? "Hide" : "Show"}</button></div>
          ${fieldErr("password")}
        </div>
        <button type="submit" data-slot="button"${acc.checking ? " disabled" : ""} class="${merge(cx(BTN_BASE, BTN_VARIANT.default, BTN_SIZE.lg, "csg-cta mt-2 h-12 w-full gap-2 rounded-full text-base"))}">${acc.checking ? "Signing in…" : "Sign in" + icon("arrow-right", "size-4")}</button>
        <p class="text-center text-xs text-muted-foreground">Can’t find your invitation email? Contact Culminate Strategy Group.</p>
        <div class="k-or"><span>or</span></div>
        <button type="button" data-action="acc-guest" data-slot="button" class="${merge(cx(BTN_BASE, BTN_VARIANT.outline, BTN_SIZE.lg, "k-guest-btn h-12 w-full gap-2 rounded-full text-base"))}">${icon("user-round", "size-4")}Try it as a guest</button>
        <p class="-mt-2 text-center text-xs text-muted-foreground">No invitation needed. You’ll see what an invited applicant sees.</p>
      </form>
    </div>`;
  }
  async function submitAccount() {
    const acc = state.account;
    if (acc.checking) return;
    acc.errors = signInProblems(acc);
    const showErrors = () => {
      render();
      const bad = document.querySelector('#account-form [aria-invalid="true"]');
      if (bad) bad.focus();
    };
    if (Object.keys(acc.errors).length) return showErrors();
    // Check the login against katalyzr/accounts.js
    acc.checking = true; render();
    let account = null;
    try { account = await ACC.check(acc.username, acc.password); }
    catch (e) { acc.errors.form = "This browser couldn’t check your sign-in. Try a recent Chrome, Edge or Safari."; }
    acc.checking = false;
    if (!account) {
      if (!acc.errors.form) acc.errors.form = "That username and password don’t match an invitation. Check your invitation email and try again.";
      return showErrors();
    }
    // A hiring manager's login: send them to the hiring manager side, already signed in
    if (account.role === "manager") {
      try { sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({ username: account.username, role: "manager", at: Date.now() })); } catch (e) { /* storage unavailable */ }
      acc.password = "";
      location.href = MANAGER_URL;
      return;
    }
    // The password is checked, then cleared right away. Only the username is kept.
    finishSignIn(account);
  }
  // After a good sign-in (password or "Try it as a guest"): open this person's invitation where they left off
  function finishSignIn(account) {
    state.account = { ...blankAccount(), signedIn: true, username: account.username };
    ACC.signIn(account.username);
    freshJourney(false);
    const resumed = loadProgress(); // pick up where this tester left off, if they've been here before
    if (NEXT_HOME) { saveProgress(); location.href = "../home/"; return; }
    if (!resumed) return goTo("welcome");
    clearTimers(); render(true); window.scrollTo({ top: 0 }); startStepTimers();
  }

  function welcomeScreen() {
    return `<div class="grid grid-cols-[1.1fr_1fr] items-center gap-16 py-6">
      <section aria-labelledby="welcome-heading">
        <p class="mb-4 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">${icon("mail-open", "size-4")}A personal invitation</p>
        <h1 id="welcome-heading" class="font-serif text-7xl leading-[1] text-balance">${myFirstName() ? esc(myFirstName()) + ", someone" : "Someone"} wants to <em class="text-primary">meet you</em>.</h1>
        <p class="mt-6 max-w-xl text-lg leading-relaxed text-pretty">We came across your work on LinkedIn and think you’d click with a hiring manager we know. No applications or screening rounds: just a short card, then two conversations.</p>
        <figure class="k-inviter mt-6">
          <img src="${INVITER.photo}" alt="${esc(INVITER.name)}" class="k-inviter-photo">
          <div>
            <blockquote class="text-base leading-relaxed">“I host the Uncommon Operator podcast, where I interview leaders about how they think. I invited you because one of them sees work the way you do.”</blockquote>
            <figcaption class="mt-2"><span class="font-medium">${esc(INVITER.name)}</span><span class="text-sm text-muted-foreground"> · ${esc(INVITER.title)}</span></figcaption>
          </div>
        </figure>
        <div class="k-how-found mt-4" role="region" aria-label="How did we find you?">
          <p class="flex items-center gap-2 font-medium">${icon("circle-help", "size-4 text-primary")}How did we find you?</p>
          <ul class="mt-2 flex flex-col gap-1.5 text-sm leading-relaxed">
            <li>${icon("shield-check", "size-4")}<span>From your public LinkedIn profile, through LinkedIn’s official tools. Never your messages or connections.</span></li>
            <li>${icon("hiring-manager", "size-4")}<span>A person at CSG picked you, not an algorithm.</span></li>
            <li>${icon("circle-check", "size-4")}<span>Your choice at every step. Opt out and we delete what we used.</span></li>
          </ul>
        </div>
        <div class="mt-10 flex items-center gap-6">
          ${button({ size: "lg", className: "csg-cta h-12 gap-2 rounded-full px-6 text-base", attrs: 'data-action="goto" data-step="build"', content: "Accept invitation" + icon("arrow-right", "size-4") })}
          <button type="button" data-action="modal" data-modal="optout" class="text-sm text-muted-foreground underline decoration-dotted underline-offset-4 hover:text-foreground">Not interested? Opt out</button>
        </div>
      </section>
      <aside aria-label="How it works" class="flex flex-col gap-8">
        <div class="relative mx-auto h-72 w-full max-w-md" aria-hidden="true">
          <div class="absolute left-6 top-6 h-64 w-48 -rotate-6 rounded-2xl border bg-card p-4 shadow-lg">
            <div class="k-sil-box"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" class="k-silhouette" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5"/></svg></div><p class="mt-3 font-serif text-xl">You</p>
            <div class="mt-2 flex gap-1.5"><span class="h-4 w-12 rounded-full bg-secondary"></span><span class="h-4 w-16 rounded-full bg-accent"></span></div>
          </div>
          <div class="absolute right-6 top-0 h-64 w-48 rotate-6 rounded-2xl border border-dashed border-brass bg-card/60 p-4 shadow-lg">
            <div class="k-sil-box is-match"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" class="k-silhouette" aria-hidden="true"><circle cx="12" cy="8.5" r="4"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5"/></svg></div><p class="mt-3 font-serif text-xl text-muted-foreground">Your match</p>
            <div class="mt-2 flex gap-1.5"><span class="h-4 w-16 rounded-full bg-accent"></span><span class="h-4 w-10 rounded-full bg-secondary"></span></div>
          </div>
        </div>
        <ol class="flex flex-col gap-3">${HOW_IT_WORKS.map((h, i) => `<li class="flex items-center gap-4 rounded-xl border bg-card/70 p-4">
          <span class="csg-step-num font-serif text-3xl leading-none text-brass">${i + 1}</span>
          ${iconTile(h.icon)}
          <div><p class="flex flex-wrap items-baseline gap-x-2 font-medium">${esc(h.title)}<span class="k-step-time">${icon("clock", "size-3.5")}${esc(h.time)}</span></p><p class="text-sm text-muted-foreground">${esc(h.body)}</p></div></li>`).join("")}</ol>
      </aside>
    </div>`;
  }

  // Shown instead of the welcome page after the applicant opts out
  function optedOutScreen() {
    return `<section class="mx-auto flex max-w-xl flex-col items-center py-16 text-center">
      ${iconTile("circle-check", "size-16")}
      <p class="mt-6 mb-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">Invitation declined</p>
      <h1 class="font-serif text-5xl leading-[1.05] text-balance">You’ve opted out.</h1>
      <p class="mt-4 text-base leading-relaxed text-muted-foreground text-pretty">Thanks for letting us know${myFirstName() ? ", " + esc(myFirstName()) : ""}. We won’t contact you about Katalyzr again, and your details won’t be shared with any hiring manager. We’ll also remove the LinkedIn profile details we used to invite you.</p>
      <p class="mt-3 text-sm text-muted-foreground">Questions? Reach out to Culminate Strategy Group any time.</p>
      <div class="mt-8 flex items-center gap-4">
        ${button({ variant: "outline", className: "h-11 gap-2 rounded-full px-5", attrs: 'data-action="undo-optout"', content: icon("rotate-ccw", "size-4") + "Changed your mind? Undo" })}
      </div>
    </section>`;
  }

  function modal() {
    if (!state.modal) return "";
    const close = `<button type="button" data-action="close-modal" class="k-modal-close rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground" aria-label="Close">${icon("x", "size-5")}</button>`;
    let body = "";
    if (state.modal === "how") {
      const item = (ic, title, text) => `<li class="flex gap-4">${iconTile(ic)}<div><p class="font-medium">${title}</p><p class="mt-1 text-sm leading-relaxed text-muted-foreground">${text}</p></div></li>`;
      body = `<p class="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">About your invitation</p>
        <h2 id="modal-title" class="font-serif text-3xl leading-tight">How did we find you?</h2>
        <p class="mt-3 text-base leading-relaxed text-muted-foreground">A fair question, since you never applied.</p>
        <ol class="mt-6 flex flex-col gap-5">
          ${item("shield-check", "From your public LinkedIn profile", "Through LinkedIn’s official tools. Only your professional details, never your messages or connections.")}
          ${item("hiring-manager", "Picked by a person", "Someone at CSG thought you and a hiring manager from the Uncommon Operator podcast see work the same way.")}
          ${item("circle-check", "Your choice, every step", "Opt out anytime and we’ll stop contacting you and delete what we used.")}
        </ol>
        <div class="mt-8 flex items-center justify-between border-t pt-5">
          <button type="button" data-action="modal" data-modal="optout" class="text-sm text-muted-foreground underline decoration-dotted underline-offset-4 hover:text-foreground">I’d rather opt out</button>
          ${button({ size: "lg", className: "csg-cta h-11 gap-2 rounded-full px-5", attrs: 'data-action="close-modal"', content: "Got it" })}
        </div>`;
    } else if (state.modal === "linkedin") {
      const li = state.linkedin, loading = li.status === "loading";
      const linkOk = LI_URL.test(li.url.trim());
      const profileHref = linkOk ? "https://www." + li.url.trim().match(LI_URL)[0].replace(/^www\./i, "") : "https://www.linkedin.com/";
      const stepRow = (n, title, body) => `<li class="flex gap-4"><span class="k-step-n">${n}</span><div class="flex-1"><p class="font-medium">${title}</p>${body}</div></li>`;
      body = `<p class="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">${icon("linkedin", "size-4")}Fill from LinkedIn</p>
        <h2 id="modal-title" class="font-serif text-3xl leading-tight">Start your card from LinkedIn</h2>
        <p class="mt-3 text-base leading-relaxed text-muted-foreground">LinkedIn doesn’t let other websites read profiles from a link, so we use the PDF of your profile that LinkedIn makes for you. It takes about 30 seconds.</p>
        <ol class="mt-6 flex flex-col gap-5">
          ${stepRow(1, "Paste your LinkedIn profile link", `<div class="mt-2 flex flex-col gap-1.5">
            <label for="li-url" class="sr-only">Your LinkedIn profile link</label>
            <input id="li-url" type="url" inputmode="url" autocomplete="url" value="${esc(li.url)}" placeholder="linkedin.com/in/your-name"${loading ? " disabled" : ""} class="${cx(INPUT, li.error && li.errorField === "url" && INVALID)}">
            <p class="text-xs text-muted-foreground">We use it to check the PDF is yours, and keep it on your card.</p></div>`)}
          ${stepRow(2, "Save your profile as a PDF", `<p class="mt-1 text-sm leading-relaxed text-muted-foreground">On your LinkedIn profile, click <strong class="text-foreground">More</strong> (or <strong class="text-foreground">Resources</strong>) under your name, then <strong class="text-foreground">Save to PDF</strong>.</p>
            <a href="${esc(profileHref)}" target="_blank" rel="noopener" class="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">${icon("linkedin", "size-4")}${linkOk ? "Open my LinkedIn profile" : "Open LinkedIn"}</a>`)}
          ${stepRow(3, "Upload the PDF", `<label for="li-pdf" class="${cx("mt-2 inline-flex cursor-pointer items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm hover:bg-secondary focus-within:ring-3 focus-within:ring-primary/20", loading && "pointer-events-none opacity-60")}">${icon("upload", "size-4")}${loading ? "Reading " + esc(li.fileName || "your profile") + "…" : "Choose my LinkedIn PDF"}<input id="li-pdf" type="file" accept="application/pdf,.pdf" class="sr-only"${loading ? " disabled" : ""}></label>
            <p class="mt-1.5 text-xs text-muted-foreground">Read right here in your browser. The PDF isn’t uploaded or saved anywhere.</p>`)}
        </ol>
        ${li.error ? `<div class="k-error-box mt-5" role="alert">${icon("circle-help", "size-5")}<div><p class="text-sm">${esc(li.error)}</p></div></div>` : ""}
        <div class="mt-6 grid grid-cols-2 gap-4">
          <div class="rounded-xl border bg-card/70 p-4"><p class="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">${icon("check", "size-3.5 text-primary")}We’ll fill in</p>
            <ul class="flex flex-col gap-1 text-sm"><li>Your name</li><li>Current role (or your last one)</li><li>Years worked, from your job dates</li><li>What you’re proudest of, from your About</li><li>Your top skills</li></ul></div>
          <div class="rounded-xl border bg-card/70 p-4"><p class="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">${icon("user-round", "size-3.5 text-brass")}You’ll add</p>
            <ul class="flex flex-col gap-1 text-sm"><li>A photo (it isn’t in the PDF)</li><li>Values</li><li>Working style</li><li>Personality</li><li>Mindset</li></ul></div>
        </div>
        <div class="mt-8 flex items-center justify-between gap-3 border-t pt-5">
          <span></span>
          ${button({ variant: "outline", className: "h-11 rounded-full px-5", attrs: `data-action="close-modal"${loading ? " disabled" : ""}`, content: "Cancel" })}
        </div>`;
    } else if (state.modal === "why-psych") {
      const item = (ic, title, text) => `<li class="flex gap-4">${iconTile(ic)}<div><p class="font-medium">${title}</p><p class="mt-1 text-sm leading-relaxed text-muted-foreground">${text}</p></div></li>`;
      const hm = firstName(MATCH.name);
      body = `<p class="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">About this conversation</p>
        <h2 id="modal-title" class="font-serif text-3xl leading-tight">Why a psychologist first?</h2>
        <p class="mt-3 text-base leading-relaxed text-muted-foreground">It’s a fair question. Marcus isn’t a gatekeeper — here’s what he’s actually there for.</p>
        <ol class="mt-6 flex flex-col gap-5">
          ${item("brain", "He puts how you think into words", `A résumé shows what you’ve done. How you think is what ${hm} cares about most, and Marcus helps translate it.`)}
          ${item("messages-square", "Your first conversation with " + hm + " starts deeper", "Marcus already knows you both, so you skip the screening questions.")}
          ${item("circle-check", "It’s not a test", "No score, no pass or fail. You were already chosen.")}
          ${item("shield-check", "He’s on your side", `He works for the introduction, not for ${hm}.`)}
          ${item("eye", "Private by default", `${hm} only sees a short Mindset brief that you approve first.`)}
        </ol>
        <div class="mt-8 flex items-center justify-end border-t pt-5">
          ${button({ size: "lg", className: "csg-cta h-11 gap-2 rounded-full px-5", attrs: 'data-action="close-modal"', content: "Got it" })}
        </div>`;
    } else if (state.modal === "end-intro") {
      const hm = firstName(MATCH.name);
      body = `<p class="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">Let Marcus know</p>
        <h2 id="modal-title" class="font-serif text-3xl leading-tight">Not the right fit?</h2>
        <p class="mt-3 text-base leading-relaxed text-muted-foreground">That’s okay. Marcus will pass on this introduction with ${esc(hm)} kindly and keep looking for the right match for you. Your card stays on your homepage.</p>
        <div class="mt-8 flex items-center justify-end gap-3 border-t pt-5">
          ${button({ variant: "outline", className: "h-11 rounded-full px-5", attrs: 'data-action="close-modal"', content: "Keep going" })}
          ${button({ size: "lg", className: "csg-cta h-11 gap-2 rounded-full px-5", attrs: 'data-action="end-intro"', content: icon("house", "size-4") + "Tell Marcus and go home" })}
        </div>`;
    } else if (state.modal === "end-early") {
      const hm = firstName(MATCH.name);
      body = `<p class="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">Before you meet Marcus</p>
        <h2 id="modal-title" class="font-serif text-3xl leading-tight">End this introduction?</h2>
        <p class="mt-3 text-base leading-relaxed text-muted-foreground">That’s okay. You won’t meet Marcus or ${esc(hm)}, and we’ll let ${esc(hm)} know kindly. We’ll keep looking for a better match, and your card stays on your homepage.</p>
        <div class="mt-8 flex items-center justify-end gap-3 border-t pt-5">
          ${button({ variant: "outline", className: "h-11 rounded-full px-5", attrs: 'data-action="close-modal"', content: "Keep going" })}
          ${button({ size: "lg", className: "csg-cta h-11 gap-2 rounded-full px-5", attrs: 'data-action="end-intro"', content: icon("house", "size-4") + "End it and go home" })}
        </div>`;
    } else if (state.modal === "optout") {
      const reasons = ["I’m not looking for a new role right now", "I don’t want to be contacted", "This isn’t the right fit for me", "Something else"];
      body = `<p class="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">Opt out</p>
        <h2 id="modal-title" class="font-serif text-3xl leading-tight">Opt out of Katalyzr?</h2>
        <p class="mt-3 text-base leading-relaxed text-muted-foreground">We’ll stop contacting you, won’t share your details with any hiring manager, and will remove the LinkedIn profile details we used to invite you.</p>
        <fieldset class="mt-6"><legend class="mb-3 text-sm font-medium">Mind telling us why? <span class="font-normal text-muted-foreground">(optional)</span></legend>
          <div class="flex flex-col gap-2">${reasons.map((r, i) => `<label class="k-radio flex cursor-pointer items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm hover:bg-secondary"><input type="radio" name="optout-reason" id="optout-reason-${i}" value="${esc(r)}"${state.optOutReason === r ? " checked" : ""}>${esc(r)}</label>`).join("")}</div>
        </fieldset>
        <div class="mt-8 flex items-center justify-end gap-3 border-t pt-5">
          ${button({ variant: "outline", className: "h-11 rounded-full px-5", attrs: 'data-action="close-modal"', content: "Keep my invitation" })}
          ${button({ size: "lg", className: "h-11 gap-2 rounded-full px-5", attrs: 'data-action="confirm-optout"', content: icon("log-out", "size-4") + "Opt out" })}
        </div>`;
    }
    return `<div class="k-modal-backdrop" data-action="close-modal"></div>
      <div class="k-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">${close}${body}</div>`;
  }

  const INPUT = "w-full rounded-lg border bg-card px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-primary/15";
  const INVALID = "border-red-500 ring-2 ring-red-500";
  function chipPicker({ key, label, desc, hint, options, selected, max, invalid }) {
    const full = selected.length >= max;
    const all = [...options, ...selected.filter((s) => !options.includes(s))];
    const draft = state.chipDrafts[key] || "";
    return `<fieldset class="${cx(invalid && "rounded-lg outline-2 outline-offset-4 outline-red-500")}">
      <div class="flex items-baseline justify-between"><legend class="text-sm font-medium">${esc(label)}</legend><span class="text-xs text-muted-foreground">${selected.length}/${max} · ${esc(hint)}</span></div>
      ${desc ? `<p class="k-chip-desc">${esc(desc)}</p>` : ""}<div class="mb-2"></div>
      <div class="flex flex-wrap gap-2">
        ${all.map((o) => {
          const on = selected.includes(o);
          return `<button type="button" data-action="chip" data-key="${key}" data-value="${esc(o)}" aria-pressed="${on}"${!on && full ? " disabled" : ""} class="${cx("flex items-center gap-1 rounded-full border px-3 py-1 text-sm transition-colors disabled:opacity-40", on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-foreground/30 hover:bg-secondary")}">${on ? icon("check", "size-3.5") : ""}${esc(o)}</button>`;
        }).join("")}
        <div class="flex items-center rounded-full border border-dashed bg-card pl-3 pr-1 focus-within:border-primary">
          <label for="chip-${key}" class="sr-only">Add your own ${esc(label.toLowerCase())}</label>
          <input id="chip-${key}" data-chip-input="${key}" value="${esc(draft)}"${full ? " disabled" : ""} placeholder="Add your own" class="w-28 bg-transparent py-1 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-40">
          <button type="button" data-action="chip-add" data-key="${key}"${full || !draft.trim() ? " disabled" : ""} class="rounded-full p-1 text-muted-foreground hover:text-foreground disabled:opacity-40">${icon("plus", "size-4")}<span class="sr-only">Add</span></button>
        </div>
      </div></fieldset>`;
  }
  // Chip-group definitions: how each picker reads and writes the applicant.
  function chipGroups() {
    const a = state.applicant;
    const custom = a.customPersonalSkills || [];
    const isPersonal = (s) => PERSONAL_SKILLS.includes(s) || custom.includes(s);
    const personal = a.skills.filter(isPersonal), tech = a.skills.filter((s) => !isPersonal(s));
    return {
      tech: { label: "Professional skills", desc: "What you’re known for at work.", hint: "up to 3", options: TECH_SKILLS, selected: tech, max: 3, invalid: a.skills.length < 2, set: (v) => updateApplicant({ skills: [...v, ...personal] }) },
      personal: { label: "Personal skills", desc: "How you work with people.", hint: "up to 3", options: PERSONAL_SKILLS, selected: personal, max: 3, invalid: a.skills.length < 2, set: (v) => updateApplicant({ skills: [...tech, ...v], customPersonalSkills: v.filter((s) => !PERSONAL_SKILLS.includes(s)) }) },
      values: { label: "Values", desc: "What matters most to you at work, in your own sense of the word.", hint: "pick at least 2", options: VALUES, selected: a.values, max: 4, invalid: a.values.length < 2, set: (v) => updateApplicant({ values: v }) },
      workingStyle: { label: "Working style", desc: "How you like to get work done day to day.", hint: "up to 3", options: WORKING_STYLES, selected: a.workingStyle, max: 3, invalid: a.workingStyle.length === 0, set: (v) => updateApplicant({ workingStyle: v }) },
      personality: { label: "Personality", desc: "How the people you work with would describe you.", hint: "pick 3–4", options: PERSONALITIES, selected: a.personality, max: 4, invalid: a.personality.length < 3, set: (v) => updateApplicant({ personality: v }) },
    };
  }
  // Shown on "Build your card" after filling from LinkedIn: what we filled, what we couldn't find, what's left
  function linkedInBanner() {
    const r = state.linkedin.result || { filled: [], missing: [], notes: [] };
    const list = (items) => items.map((x) => esc(x)).join(", ");
    return `<div class="k-li-banner" role="status">${icon("linkedin", "size-5")}<div>
      <p class="font-medium">Filled from your LinkedIn profile</p>
      ${r.filled.length ? `<p class="text-sm text-muted-foreground"><strong class="text-foreground">Filled in:</strong> ${list(r.filled)}.</p>` : ""}
      ${r.missing.length ? `<p class="text-sm text-muted-foreground"><strong class="text-foreground">Not on your LinkedIn:</strong> ${list(r.missing)}. Add ${r.missing.length > 1 ? "them" : "it"} below.</p>` : ""}
      ${r.notes.map((n) => `<p class="text-sm text-muted-foreground">${esc(n)}</p>`).join("")}
      <p class="text-sm text-muted-foreground">Check everything, then ${state.applicant.photo ? "" : "add a photo and "}choose your values, working style and personality. Those aren’t on LinkedIn, so they’re yours to pick.</p>
    </div><button type="button" data-action="li-dismiss" class="rounded-full p-1 text-muted-foreground hover:text-foreground" aria-label="Dismiss">${icon("x", "size-4")}</button></div>`;
  }
  function buildScreen() {
    const a = state.applicant, list = checklist(a), done = list.filter((c) => c.done).length, ready = done === list.length;
    const err = (bad) => state.showErrors && bad;
    const groups = chipGroups();
    const picker = (key) => chipPicker({ key, ...groups[key], invalid: err(groups[key].invalid) });
    const field = (label, id, input) => `<div class="flex flex-col gap-1.5"><label for="${id}" class="text-sm font-medium">${esc(label)}</label>${input}</div>`;
    const section = (title, body, ic) => `<section class="flex flex-col gap-5"><h2 class="flex items-center gap-3 font-serif text-2xl">${iconTile(ic)}${esc(title)}</h2>${body}</section>`;
    return `<div>
      <div class="flex items-end justify-between">
        ${pageHeading({ eyebrow: "Step 1 · Build your card", title: "This is how you’ll be introduced.", description: "Your card is what your match sees first. Keep it honest and specific — it updates as you type." })}
        <div class="mb-8 flex items-center gap-3">
          ${!isDev() ? "" : button({ variant: "outline", className: "gap-2 rounded-full", attrs: 'data-action="fill-sample"', content: icon("sparkles", "size-4") + "Dev · Fill with sample" })}
        </div>
      </div>
      <div class="grid grid-cols-[360px_minmax(0,1fr)] items-start gap-10">
        <div class="sticky top-6 flex flex-col gap-4">
          ${profileCard(a, { label: "You · Live preview", editing: true })}
          <div class="rounded-xl border bg-card/70 p-4">
            <p class="mb-2 text-xs font-medium text-muted-foreground">${done} of ${list.length} complete</p>
            <ul class="grid grid-cols-2 gap-x-3 gap-y-1.5">${list.map((c) => `<li class="${cx("flex items-center gap-1.5 text-xs", c.done ? "text-foreground" : "text-muted-foreground")}">
              <span class="${cx("flex size-4 items-center justify-center rounded-full border", c.done && "border-primary bg-primary text-primary-foreground")}">${c.done ? icon("check", "size-2.5") : ""}</span>${esc(c.label)}</li>`).join("")}</ul>
          </div>
        </div>
        <form id="build-form" class="flex flex-col gap-8 rounded-2xl border bg-card p-8" novalidate>
          <p class="k-only-form">${icon("clock", "size-4")}<span><strong>This card is the only thing you’ll fill out.</strong> It takes about 5 minutes. After this, we do the work.</span></p>
          ${state.linkedin.imported ? linkedInBanner() : `<div class="k-li-start"><div><p class="font-medium">Save time: start from your LinkedIn profile</p><p class="text-sm text-muted-foreground">We’ll fill in your name, role, experience and top skills. You check the rest.</p></div>
            ${button({ size: "lg", className: "csg-cta shrink-0 gap-2 rounded-full px-4", attrs: 'data-action="modal" data-modal="linkedin"', content: icon("linkedin", "size-4") + "Fill from LinkedIn" })}</div>`}
          ${section("The basics", `
            <div class="${cx("flex items-center gap-4 rounded-lg", err(!a.photo) && "outline-2 outline-offset-4 outline-red-500")}">
              ${avatar(a, "size-16 rounded-full")}
              <div class="flex flex-wrap gap-2">
                <label for="f-photo" class="inline-flex cursor-pointer items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-sm hover:bg-secondary focus-within:ring-3 focus-within:ring-primary/20">${icon("upload", "size-4")}Upload photo<input id="f-photo" type="file" accept="image/*" class="sr-only"></label>
                <button type="button" data-action="sample-photo" class="rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground">Use sample photo</button>
              </div>
            </div>
            ${state.photoError ? `<p class="text-sm" role="alert" style="color:var(--csg-coral-deep)">${esc(state.photoError)}</p>` : ""}
            <div class="grid grid-cols-2 gap-4">
              ${field("Full name", "f-name", `<input id="f-name" data-field="name" class="${cx(INPUT, err(!a.name.trim()) && INVALID)}" value="${esc(a.name)}" autocomplete="name">`)}
              ${field("Current role", "f-role", `<input id="f-role" data-field="role" class="${cx(INPUT, err(!a.role.trim()) && INVALID)}" value="${esc(a.role)}" autocomplete="organization-title">`)}
            </div>
            ${field("Industry", "f-industry", `<input id="f-industry" data-field="industry" maxlength="100" class="${INPUT}" value="${esc(a.industry)}">`)}`, "user-round")}
          ${section("Experience", `
            <div class="grid grid-cols-[120px_minmax(0,1fr)] gap-4">
              ${field("Years", "f-years", `<input id="f-years" data-field="experienceYears" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" class="${cx(INPUT, err(!a.experienceYears.trim()) && INVALID)}" value="${esc(a.experienceYears)}">`)}
              ${field("In one sentence, what are you proudest of in your work?", "f-exp", `<input id="f-exp" data-field="experience" maxlength="140" class="${cx(INPUT, err(!a.experience.trim()) && INVALID)}" value="${esc(a.experience)}">`)}
            </div>
            ${picker("tech")}${picker("personal")}`, "briefcase-business")}
          ${section("How you work", picker("values") + picker("workingStyle") + picker("personality"), "compass")}
          ${section("How you think", MINDSETS.panel(me().username), "brain")}
          <div class="flex items-center justify-between border-t pt-6">
            ${ready ? `<p class="flex items-center gap-2 text-sm font-medium text-primary">${icon("circle-check", "size-5")}That’s it, you’re done. No more forms.</p>` : `<p class="text-sm text-muted-foreground">Complete every section to find your match.</p>`}
            <button type="submit" data-slot="button" class="${merge(cx(BTN_BASE, BTN_VARIANT.default, BTN_SIZE.lg, "csg-cta h-11 gap-2 rounded-full px-5"))}">Find my match${icon("arrow-right", "size-4")}</button>
          </div>
        </form>
      </div></div>`;
  }

  // Step 2: CSG has already chosen the match by hand, before the applicant joined.
  // The applicant flips a face-down card to see who it is.
  function waitingScreen() {
    const first = firstName(MATCH.name);
    const front = `<button type="button" data-action="flip" class="flip-front flex w-full flex-col items-center justify-center gap-5 rounded-2xl border-2 border-dashed border-brass/60 bg-card p-8 text-center shadow-sm" aria-label="Flip this card to see your match">
        <span class="flex size-16 items-center justify-center rounded-full bg-accent">${icon("hiring-manager", "size-7 text-accent-foreground")}</span>
        <div><p class="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Your match</p>
          <p class="mt-2 font-serif text-2xl leading-tight text-balance">Flip this card to see your match!</p></div>
        <p class="text-sm text-muted-foreground">Chosen by hand by Culminate Strategy Group</p>
        <span class="flip-hint flex items-center gap-1.5 text-xs font-medium text-primary">${icon("rotate-cw", "size-3.5")}Click to flip</span>
      </button>`;
    const back = `<div class="flip-back">${profileCard(MATCH, { label: "Your match" })}</div>`;
    return `<div>
      ${pageHeading({ eyebrow: "Step 2 · Your match is ready", title: "Your card is complete.", description: "Culminate Strategy Group already chose a hiring manager for you to meet — by hand, before you were invited. This isn’t a marketplace: you get one introduction at a time." })}
      ${threeColumns(
        profileCard(state.applicant, { label: "You" }),
        `<div class="flex h-full flex-col items-center pt-32 text-center">
          <div class="flex w-full items-center" aria-hidden="true">
            <span class="size-2 rounded-full bg-brass"></span><span class="h-px flex-1 bg-gradient-to-r from-brass to-transparent"></span><span class="h-px flex-1 bg-gradient-to-l from-brass to-transparent"></span><span class="size-2 rounded-full bg-brass"></span>
          </div>
          <p id="flip-status" role="status" aria-live="polite" class="mt-6 max-w-xs text-sm text-muted-foreground">${state.flipped ? `Meet ${esc(first)}. Next, see everything you two share.` : "Your match is waiting on the other side of the card."}</p>
          ${state.flipped ? button({ size: "lg", className: "csg-cta mt-8 h-11 gap-2 rounded-full px-5", attrs: 'data-action="goto" data-step="match"', content: "See what you share" + icon("arrow-right", "size-4") }) : ""}
        </div>`,
        `<div class="${cx("flip-card", state.flipped && "is-flipped")}"><div class="flip-inner">${front}${back}</div></div>`
      )}</div>`;
  }

  function matchScreen() {
    const c = connection(state.applicant, MATCH), first = firstName(MATCH.name);
    return `<div>
      ${pageHeading({ eyebrow: "Step 3 · Your match", title: `Meet <em class="text-primary">${esc(MATCH.name)}</em>.`, description: `${first} runs operations at ${MATCH.company}. Highlighted traits are the ones you share.` })}
      <div class="-mt-4 mb-8 flex items-center gap-4">
        ${button({ size: "lg", className: "csg-cta h-11 gap-2 rounded-full px-6", attrs: 'data-action="goto" data-step="episode"', content: `Next: get to know ${esc(first)}` + icon("arrow-right", "size-4") })}
        <p class="max-w-md text-sm leading-relaxed text-muted-foreground">Listen to ${esc(first)}’s podcast episode, or skim it. You’ll need to finish it before your first conversation.</p>
      </div>
      ${threeColumns(
        profileCard(state.applicant, { label: "You", highlight: c.highlight }),
        connectionPanel(c),
        profileCard(MATCH, {
          label: "Your match", highlight: c.highlight, className: anim("animate-in fade-in slide-in-from-right-8 duration-700"),
          footer: `<div class="flex items-center gap-3 border-t bg-secondary/50 px-5 py-3">${icon("headphones", "size-4 text-primary")}
            <p class="flex-1 text-xs leading-snug"><span class="font-medium">${PODCAST}</span> episode attached</p>
            <span class="flex items-center gap-1 text-[11px] text-muted-foreground">${icon("lock", "size-3")}Unlocks next</span></div>`,
        })
      )}</div>`;
  }

  function currentChapter(t) { return [...CHAPTERS].reverse().find((c) => t >= c.start) || CHAPTERS[0]; }
  const scrubBg = (pct) => `linear-gradient(to right, var(--brass) ${pct}%, color-mix(in oklch, var(--primary-foreground) 20%, transparent) ${pct}%)`;
  function podcastPlayer() {
    const p = state.player, pct = (p.time / EPISODE_LENGTH) * 100, ch = currentChapter(p.time);
    return `<section id="player" aria-label="${PODCAST} podcast player" class="border-t bg-primary text-primary-foreground">
      <div class="flex gap-3 p-4">
        <img src="images/podcast-cover.jpg" alt="" class="size-16 shrink-0 rounded-md object-cover" data-fallback="UO">
        <div class="min-w-0"><p class="text-[11px] uppercase tracking-[0.14em] text-primary-foreground/70">${PODCAST} · Ep. 47</p>
          <p class="font-serif text-lg leading-snug text-pretty">Elena Vasquez on building calm companies in chaotic markets</p></div>
      </div>
      <div class="px-4">
        <label for="episode-scrubber" class="sr-only">Seek episode</label>
        <input id="episode-scrubber" type="range" min="0" max="${EPISODE_LENGTH}" step="1" value="${p.time}" aria-valuetext="${fmt(p.time)} of ${fmt(EPISODE_LENGTH)}" class="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-primary-foreground/20 accent-brass" style="background:${scrubBg(pct)}">
        <div class="mt-1 flex justify-between text-[11px] tabular-nums text-primary-foreground/70">
          <span id="ep-cur">${fmt(p.time)}</span><span id="ep-chapter" class="truncate px-2">${esc(ch.label)}</span><span id="ep-rem">-${fmt(EPISODE_LENGTH - p.time)}</span>
        </div>
      </div>
      <div class="flex items-center justify-between px-4 py-3">
        <button type="button" data-action="speed" class="w-12 rounded-md border border-primary-foreground/25 py-1 text-xs tabular-nums hover:bg-primary-foreground/10" aria-label="Playback speed ${p.speed}x">${p.speed}x</button>
        <div class="flex items-center gap-3">
          <button type="button" data-action="seek-rel" data-delta="-15" class="rounded-full p-2 hover:bg-primary-foreground/10">${icon("rotate-ccw", "size-5")}<span class="sr-only">Back 15 seconds</span></button>
          <button type="button" data-action="play" class="flex size-12 items-center justify-center rounded-full bg-brass text-foreground transition-transform hover:scale-105">${p.playing ? icon("pause", "size-5 fill-current") : icon("play", "ml-0.5 size-5 fill-current")}<span class="sr-only">${p.playing ? "Pause" : "Play"}</span></button>
          <button type="button" data-action="seek-rel" data-delta="30" class="rounded-full p-2 hover:bg-primary-foreground/10">${icon("rotate-cw", "size-5")}<span class="sr-only">Forward 30 seconds</span></button>
        </div>
        <span class="w-12 text-right text-[11px] tabular-nums text-primary-foreground/70">${fmt(EPISODE_LENGTH)}</span>
      </div>
      <details id="chapters" class="group border-t border-primary-foreground/15"${p.chaptersOpen ? " open" : ""}>
        <summary class="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 text-xs text-primary-foreground/80 hover:text-primary-foreground">Chapters${icon("chevron-down", "size-4 transition-transform group-open:rotate-180")}</summary>
        <ol class="px-2 pb-2">${CHAPTERS.map((c) => `<li><button type="button" data-action="chapter" data-start="${c.start}" class="${cx("flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs hover:bg-primary-foreground/10", c === ch && "bg-primary-foreground/10 text-brass")}"><span>${esc(c.label)}</span><span class="tabular-nums text-primary-foreground/60">${fmt(c.start)}</span></button></li>`).join("")}</ol>
      </details>
      <div class="flex items-center justify-between border-t border-primary-foreground/15 px-4 py-2.5 text-xs">${
        state.episodeListened ? `<span class="flex items-center gap-1.5 text-brass">${icon("check", "size-3.5")}Episode listened</span>`
          : `<span id="ep-pct" class="text-primary-foreground/70">${Math.round(pct)}% listened</span>`
      }</div>
    </section>`;
  }
  // Update the player in place on each tick, so dragging the scrubber isn't interrupted.
  function updatePlayerDom() {
    const p = state.player, pct = (p.time / EPISODE_LENGTH) * 100, ch = currentChapter(p.time);
    const $ = (id) => document.getElementById(id);
    const scrub = $("episode-scrubber");
    if (!scrub) return;
    scrub.value = p.time;
    scrub.style.background = scrubBg(pct);
    scrub.setAttribute("aria-valuetext", `${fmt(p.time)} of ${fmt(EPISODE_LENGTH)}`);
    $("ep-cur").textContent = fmt(p.time);
    $("ep-chapter").textContent = ch.label;
    $("ep-rem").textContent = "-" + fmt(EPISODE_LENGTH - p.time);
    if ($("ep-pct")) $("ep-pct").textContent = Math.round(pct) + "% listened";
    document.querySelectorAll('[data-action="chapter"]').forEach((b) => {
      const on = Number(b.dataset.start) === ch.start;
      b.classList.toggle("bg-primary-foreground/10", on);
      b.classList.toggle("text-brass", on);
    });
  }
  function seek(t) {
    state.player.time = Math.max(0, Math.min(EPISODE_LENGTH, t));
    afterTimeChange();
  }
  function afterTimeChange() {
    const p = state.player;
    let structural = false;
    if (p.time >= EPISODE_LENGTH && p.playing) { p.playing = false; structural = true; }
    if (!state.episodeListened && p.time >= EPISODE_LENGTH * 0.9) { state.episodeListened = true; structural = true; }
    structural ? render() : updatePlayerDom();
  }
  function episodeScreen() {
    const c = connection(state.applicant, MATCH), first = firstName(MATCH.name);
    return `<div>
      ${pageHeading({ eyebrow: "Step 4 · The introduction", title: esc(`Hear ${first} in her own words.`), description: `Instead of a job description, you get an hour of ${first} on ${PODCAST}. You haven’t heard this one before — that’s the point.` })}
      ${threeColumns(
        profileCard(state.applicant, { label: "You", highlight: c.highlight }),
        `<div class="flex h-full flex-col items-center gap-5 pt-4 text-center">
          <p class="k-episode-options" role="note">${icon("file-text", "size-4")}${icon("download", "size-4")}${icon("notebook-pen", "size-4")}<span><strong>Short on time?</strong> You can read the transcript, download the episode or take notes. The buttons are right under the player.</span></p>
          <span class="flex size-14 items-center justify-center rounded-full bg-accent">${icon("headphones", "size-6 text-accent-foreground")}</span>
          <div class="max-w-xs space-y-3">
            <p class="font-serif text-2xl leading-snug text-balance">Listen for how she thinks, not what she knows.</p>
            <p class="text-sm leading-relaxed text-muted-foreground">About ${Math.round(EPISODE_LENGTH / 60)} minutes. No notes or prep needed — the psychologist will ask what stayed with you.</p>
          </div>
          ${!state.episodeListened ? `<p class="max-w-xs text-xs leading-relaxed text-muted-foreground">${icon("lock", "size-3")}<span style="margin-left:0.3rem">Listen to unlock your first conversation. Already heard it? Click “I’ve already listened.”</span></p>` : ""}
          ${button({ size: "lg", className: cx("h-11 w-full max-w-xs gap-2 rounded-full", state.episodeListened && "csg-cta"), attrs: `data-action="goto" data-step="psychologist"${state.episodeListened ? "" : " disabled"}`, content: "Continue to first interview" + icon("arrow-right", "size-4") })}
          ${!state.episodeListened ? button({ variant: "outline", size: "lg", className: "-mt-1 h-11 w-full max-w-xs gap-2 rounded-full", attrs: 'data-action="listened" style="border:1.5px solid var(--csg-navy, #221f3b)"', content: icon("check", "size-4") + "I’ve already listened" }) : ""}
          <div class="flex w-full max-w-md flex-col gap-2">
            <div class="overflow-hidden rounded-2xl text-left shadow-lg">${safe("podcast player", podcastPlayer)}</div>
            <div class="flex items-center justify-between gap-3">
              <p class="text-left text-xs text-muted-foreground">Your place is saved, so you can listen in parts.</p>
              <div class="flex items-center gap-2" aria-label="Episode tools">
                <!-- Prototype: these show what each tool is; they don't do anything yet -->
                <button type="button" class="k-tool" data-tip="Read the transcript" aria-label="Read the transcript">${icon("file-text", "size-4")}</button>
                <button type="button" class="k-tool" data-tip="Download the episode" aria-label="Download the episode">${icon("download", "size-4")}</button>
                <button type="button" class="k-tool" data-tip="Jot down quick notes" aria-label="Jot down quick notes">${icon("notebook-pen", "size-4")}</button>
              </div>
            </div>
          </div>
          <div class="w-full max-w-md rounded-xl border bg-card/70 p-4 text-left">
            <p class="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">${icon("ear", "size-3.5 text-brass")}Listen for what you share</p>
            <ul class="flex flex-wrap gap-1.5">${[...c.values, ...c.personality].map((i) => chip(i, true)).join("")}</ul>
          </div>
        </div>`,
        profileCard(MATCH, { label: "Your match", highlight: c.highlight })
      )}</div>`;
  }

  function callControl(action, active, label, iconHtml) {
    return `<button type="button" data-action="${action}" aria-label="${label}" title="${label}" class="${cx("flex size-12 items-center justify-center rounded-full transition-colors", active ? "bg-white/10 hover:bg-white/20" : "bg-white text-foreground hover:bg-white/90")}">${iconHtml}</button>`;
  }
  function videoCall(cfg) {
    const c = state.call;
    return `<section aria-label="${esc(cfg.callTitle)}" class="${cx("flex flex-col overflow-hidden rounded-2xl border bg-foreground text-background shadow-xl", anim("animate-in fade-in zoom-in-95 duration-500"))}">
      <div class="flex items-center justify-between px-5 py-3 text-sm">
        <div class="flex items-center gap-2"><span class="flex size-2 rounded-full bg-red-500" aria-hidden="true"></span><span class="font-medium">${esc(cfg.callTitle)}</span></div>
        <span id="call-time" class="tabular-nums text-background/70">${fmt(c.seconds)}</span>
      </div>
      <div class="relative aspect-video overflow-hidden bg-black">
        <img src="${esc(cfg.remote.photo)}" alt="Video feed of ${esc(cfg.remote.name)}" class="size-full object-cover" data-fallback="Video unavailable. Try leaving and rejoining the call.">
        <div class="absolute bottom-4 left-4 rounded-lg bg-black/55 px-3 py-1.5 backdrop-blur"><p class="text-sm font-medium">${esc(cfg.remote.name)}</p><p class="text-xs text-white/70">${esc(cfg.remote.title)}</p></div>
        ${c.captions ? `<p class="absolute inset-x-0 bottom-20 mx-auto w-fit max-w-[70%] rounded-md bg-black/65 px-4 py-2 text-center text-sm leading-relaxed text-white">${esc(cfg.caption)}</p>` : ""}
        <div class="absolute right-4 top-4 h-32 w-48 overflow-hidden rounded-xl border-2 border-white/20 bg-neutral-800 shadow-lg">
          ${c.cam ? avatar(state.applicant, "size-full text-2xl text-white") : '<div class="flex size-full items-center justify-center text-xs text-white/60">Camera off</div>'}
          <span class="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded bg-black/55 px-1.5 py-0.5 text-[11px] text-white">${!c.mic ? icon("mic-off", "size-3") : ""}You</span>
        </div>
      </div>
      <div class="flex items-center justify-center gap-3 px-5 py-4">
        ${callControl("toggle-mic", c.mic, c.mic ? "Mute" : "Unmute", icon(c.mic ? "mic" : "mic-off", "size-5"))}
        ${callControl("toggle-cam", c.cam, c.cam ? "Turn camera off" : "Turn camera on", icon(c.cam ? "video" : "video-off", "size-5"))}
        ${callControl("toggle-captions", c.captions, c.captions ? "Hide captions" : "Show captions", icon("captions", "size-5"))}
        ${LENGTH[state.step] ? `<span class="k-call-length ml-4">${icon("clock", "size-4")}About ${LENGTH[state.step]}</span>` : ""}
        <button type="button" data-action="end-call" data-next="${cfg.next}" class="ml-2 flex items-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-medium text-white hover:bg-red-700">${icon("phone-off", "size-4")}End call</button>
      </div>
    </section>`;
  }
  // Step 5 sidebar: who Dr. Hale is and what he does / doesn't do
  function advocateCard() {
    const row = (ok, text) => `<li class="flex items-start gap-2">${icon(ok ? "check" : "x", cx("mt-0.5 size-3.5 shrink-0", ok ? "text-primary" : "text-brass"))}${esc(text)}</li>`;
    return `<div class="rounded-xl border bg-card p-4">
      <p class="mb-3 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">${icon("shield-check", "size-3.5 text-brass")}Who you’re meeting first</p>
      <div class="flex items-center gap-3">${avatar(PSYCH, "size-12 rounded-full")}<div><p class="font-serif text-lg leading-tight">${esc(PSYCH.name)}</p><p class="text-xs text-muted-foreground">${esc(PSYCH.credentials)}</p></div></div>
      <p class="mt-3 text-sm leading-relaxed">He meets you first, then introduces you to ${esc(firstName(MATCH.name))} and steps back.</p>
      <p class="mt-3 text-xs font-medium">He will</p>
      <ul class="mt-1 flex flex-col gap-1 text-sm">${row(true, "Help put how you think into words")}${row(true, "Introduce you to " + firstName(MATCH.name) + ", then step back")}</ul>
      <p class="mt-3 text-xs font-medium">He won’t</p>
      <ul class="mt-1 flex flex-col gap-1 text-sm">${row(false, "Score or grade you")}${row(false, "Decide whether you move forward")}${row(false, "Share anything without your OK")}</ul>
    </div>`;
  }
  // Step 5: what each side gets from the psychologist conversation
  function whoBenefits() {
    const col = (title, ic, items) => `<div class="rounded-xl border bg-card/70 p-4">
      <p class="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">${icon(ic, "size-3.5 text-brass")}${title}</p>
      <ul class="flex flex-col gap-1.5 text-sm">${items.map((i) => `<li class="flex items-start gap-2">${icon("check", "mt-0.5 size-3.5 shrink-0 text-primary")}${esc(i)}</li>`).join("")}</ul></div>`;
    return `<div class="mt-6 grid grid-cols-2 gap-4">
      ${col("What you get", "user-round", ["Someone in your corner before the big conversation", "Your strengths put into words by an expert", "A say in exactly what Elena hears"])}
      ${col(`What ${firstName(MATCH.name)} gets`, "hiring-manager", ["Confidence the fit is real, not just a strong résumé", "A head start on how you like to work", "A first conversation that starts deep, not with small talk"])}
    </div>`;
  }
  // Step 5, right after the call: Marcus is writing the brief; an email lets them know it's ready.
  // Prototype: the email is shown on the page, and its button opens the brief.
  function briefPending() {
    const hm = firstName(MATCH.name);
    return `<section aria-label="Your Mindset brief is on its way" class="${cx("rounded-2xl border bg-card p-8", anim("animate-in fade-in duration-500"))}">
      <p class="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">${icon("circle-check", "size-4")}Conversation done</p>
      <h2 class="font-serif text-3xl leading-tight">Marcus is writing your Mindset brief.</h2>
      <p class="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">We’ll email you when it’s ready, usually within a day. For privacy, you read it here in Katalyzr, not in the email. Nothing goes to ${esc(hm)} until you approve it.</p>
      <div class="k-mock-email mt-6">
        <p class="k-mock-email-label">${icon("mail", "size-3.5")}Prototype: the email you’d get</p>
        <p class="text-xs text-muted-foreground">From: Katalyzr · Culminate Strategy Group</p>
        <p class="mt-1 font-medium">Your Mindset brief is ready</p>
        <p class="mt-2 text-sm leading-relaxed text-muted-foreground">Marcus has written up your conversation. Read it, then approve it or suggest a change before ${esc(hm)} sees it.</p>
        ${button({ size: "lg", className: "csg-cta mt-4 h-11 gap-2 rounded-full px-5", attrs: 'data-action="brief-open"', content: "Open my brief" + icon("arrow-right", "size-4") })}
      </div>
    </section>`;
  }
  // Step 5, after the call: the brief Marcus will share with Elena, which the applicant approves first
  function mindsetBrief() {
    const a = state.applicant, c = connection(a, MATCH), b = state.brief, first = firstName(a.name || "You");
    const lower = (arr) => arr.map((x) => x.toLowerCase());
    const join = (arr) => (arr.length <= 1 ? arr.join("") : arr.slice(0, -1).join(", ") + " and " + arr[arr.length - 1]);
    const shared = [...c.values, ...c.workingStyle];
    const points = [
      { ic: "compass", title: `How ${first} works`, text: a.workingStyle.length || a.personality.length
        ? [a.workingStyle.length ? `Works best with ${join(lower(a.workingStyle))}.` : "", a.personality.length ? `Comes across as ${join(lower(a.personality))}.` : ""].filter(Boolean).join(" ")
        : "A thoughtful, deliberate way of working." },
      { ic: "lightbulb", title: "What drives them", text: a.values.length ? `${first} cares most about ${join(lower(a.values))}.` : "A clear sense of why they do the work they do." },
      { ic: "handshake", title: `Where you two will click`, text: shared.length ? `You both care about ${join(lower(shared))}. Expect a conversation that gets specific fast.` : "Different strengths that complement each other well." },
    ];
    const allChecked = points.every((_, i) => b.checks[i] === "yes" || b.checks[i] === "no");
    return `<section aria-label="Your Mindset brief" class="${cx("rounded-2xl border bg-card p-8", anim("animate-in fade-in duration-500"))}">
      <p class="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">${icon("eye", "size-4")}Before ${esc(firstName(MATCH.name))} sees anything</p>
      <h2 class="font-serif text-3xl leading-tight">Your Mindset brief</h2>
      <p class="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">Marcus wrote this from your conversation. It’s the only thing from the call he’ll share with ${esc(firstName(MATCH.name))}. Read it, then approve it or suggest a change.</p>
      <p class="k-one-way mt-3">${icon("send", "size-5")}<span><strong>If you suggest a change:</strong> ${esc(firstName(MATCH.name))} sees Marcus’s brief <em>and</em> your note, marked as written by you. Marcus doesn’t rewrite the brief or reply unless you reach out first.</span></p>
      <div class="mt-6 rounded-xl border-l-4 border-brass bg-secondary/50 p-6">
        <div class="mb-4 flex items-center justify-between text-xs text-muted-foreground"><span class="font-medium uppercase tracking-[0.14em]">Mindset brief · ${esc(a.name)}</span><span>Prepared by ${esc(PSYCH.name)}</span></div>
        <p class="k-brief-ask">${icon("circle-help", "size-4")}Read each point. Does it sound like you?</p>
        <ul class="flex flex-col gap-4">${points.map((p, i) => {
          const ans = b.checks[i];
          const yes = `<button type="button" class="${cx("k-brief-check", ans === "yes" && "is-yes")}" data-action="brief-check" data-i="${i}" data-ans="yes" aria-pressed="${ans === "yes"}">${icon("check", "size-3.5")}Sounds like me</button>`;
          const no = `<button type="button" class="${cx("k-brief-check", ans === "no" && "is-no")}" data-action="brief-check" data-i="${i}" data-ans="no" data-title="${esc(p.title)}" aria-pressed="${ans === "no"}">${icon("x", "size-3.5")}Not quite</button>`;
          return `<li class="${cx("flex gap-4", ans === "no" && "k-brief-flagged")}">${iconTile(p.ic)}<div class="flex-1"><p class="font-medium">${esc(p.title)}</p><p class="mt-0.5 text-sm leading-relaxed text-muted-foreground">${esc(p.text)}</p><div class="mt-2 flex items-center gap-2">${yes}${no}</div></div></li>`;
        }).join("")}</ul>
      </div>
      ${b.noteSent ? `<p class="mt-4 flex items-center gap-2 text-sm text-primary">${icon("check", "size-4")}Got it. ${esc(firstName(MATCH.name))} will see your note next to Marcus’s brief, marked as written by you.</p>` : ""}
      ${b.editing ? `<div class="mt-6 flex flex-col gap-2"><label for="brief-note" class="text-sm font-medium">What should Marcus change?</label>
        <textarea id="brief-note" rows="3" class="${INPUT} resize-none" placeholder="e.g. I’d describe myself as more collaborative than async-first.">${esc(b.note)}</textarea>
        <div class="flex justify-end gap-3">${button({ variant: "outline", className: "h-10 rounded-full px-4", attrs: 'data-action="brief-cancel"', content: "Cancel" })}${button({ className: "h-10 rounded-full px-4", attrs: 'data-action="brief-send"', content: "Send to Marcus" })}</div></div>` : ""}
      <div class="mt-6 flex items-center justify-between border-t pt-6">
        ${b.approved
          ? `<p class="flex items-center gap-2 text-sm font-medium text-primary">${icon("circle-check", "size-5")}Approved and shared with ${esc(firstName(MATCH.name))}.</p>${button({ size: "lg", className: "csg-cta h-11 gap-2 rounded-full px-5", attrs: 'data-action="goto" data-step="hiring-manager"', content: `Continue to meet ${esc(firstName(MATCH.name))}` + icon("arrow-right", "size-4") })}`
          : `${b.editing ? "<span></span>" : `<button type="button" data-action="brief-edit" class="text-sm text-muted-foreground underline decoration-dotted underline-offset-4 hover:text-foreground">Suggest a change</button>`}${button({ size: "lg", className: cx("h-11 gap-2 rounded-full px-5", allChecked && "csg-cta"), attrs: `data-action="brief-approve"${allChecked ? "" : ' disabled title="Check each point first"'}`, content: icon("check", "size-4") + (!allChecked ? "Check each point first" : b.noteSent ? "Approve with my note" : `Approve & share with ${esc(firstName(MATCH.name))}`) })}`}
      </div>
      ${endIntroLink()}
    </section>`;
  }
  // "Not feeling it?" — ends the introduction and goes to the homepage (brief and final page)
  // After the episode, before meeting Marcus: a way out without talking to anyone first
  function endEarlyLink() {
    return `<p class="k-end-early">${icon("log-out", "size-4")}<span>Heard the episode and don’t think ${esc(firstName(MATCH.name))} is right for you? You don’t have to meet Marcus. <button type="button" data-action="modal" data-modal="end-early" class="font-medium underline decoration-dotted underline-offset-4 hover:text-foreground">End this introduction</button></span></p>`;
  }
  function endIntroLink() {
    return `<p class="mt-5 text-sm text-muted-foreground">Not the right fit? <button type="button" data-action="modal" data-modal="end-intro" class="underline decoration-dotted underline-offset-4 hover:text-foreground">Let Marcus know</button></p>`;
  }

  /* ---------- Booking calendar (steps 5 & 6) ---------- */
  // Prototype availability: weekdays from tomorrow for 5 weeks, with a few days and times taken.
  // A real build would read the psychologist's and hiring manager's calendars.
  // Hour-long blocks, like the hiring manager's schedule (8:00 AM to 6:00 PM, Central)
  const SLOT_TIMES = ["8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];
  const LENGTH = { psychologist: "30 minutes" }; // the hiring manager decides how long their call runs
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fromYmd = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const prettyDay = (s) => fromYmd(s).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const shortDay = (s) => fromYmd(s).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  function bookingWindow(kind) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    let start = new Date(today); start.setDate(start.getDate() + 1);
    // The hiring manager interview has to come after the psychologist conversation
    const psych = state.booking.psychologist;
    if (kind === "hiring-manager" && psych.confirmed && psych.date) { const p = fromYmd(psych.date); p.setDate(p.getDate() + 1); if (p > start) start = p; }
    const end = new Date(start); end.setDate(end.getDate() + 35);
    return { start, end };
  }
  // The month a calendar shows: never earlier than the first month with a day you can still pick
  // (on Dec 31 that's January, since today can't be picked). saved: the month they last looked at.
  function firstOpenMonth({ start, end }, isOpen) {
    for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) if (isOpen(ymd(d))) return new Date(d.getFullYear(), d.getMonth(), 1);
    return new Date(start.getFullYear(), start.getMonth(), 1);
  }
  function calendarMonth(saved, win, isOpen) {
    const open = firstOpenMonth(win, isOpen), m = saved ? fromYmd(saved) : open;
    return m > open ? m : open;
  }
  const bookingMonth = (kind) => calendarMonth(state.booking[kind].month, bookingWindow(kind), (ds) => slotsFor(kind, ds).length > 0);
  const isUpcoming = (ds) => ds > ymd(new Date()); // tomorrow or later (YYYY-MM-DD sorts by date)
  function slotsFor(kind, dateStr) {
    const d = fromYmd(dateStr), { start, end } = bookingWindow(kind);
    if (d < start || d > end || d.getDay() === 0 || d.getDay() === 6) return [];
    const seed = d.getDate() * 7 + d.getMonth() * 3 + (kind === "psychologist" ? 0 : 2);
    if (seed % 6 === 0) return []; // fully booked that day
    return SLOT_TIMES.filter((_, i) => (seed + i) % 3 !== 0);
  }
  // The booked call's start as a Date (times are Central; the prototype treats them as local time)
  function bookedStart(kind) {
    const b = state.booking[kind];
    const [, h, m, ap] = b.time.match(/(\d+):(\d+) (AM|PM)/);
    const d = fromYmd(b.date);
    d.setHours((Number(h) % 12) + (ap === "PM" ? 12 : 0), Number(m), 0, 0);
    return d;
  }
  // "Join video call" stays greyed out until the booked time (or the prototype's "Skip to time")
  const callIsOpen = (kind) => {
    const b = state.booking[kind];
    if (b.skipped || b.confirmed) return true; // prototype: testers can join right after booking
    try { return Date.now() >= bookedStart(kind).getTime(); } catch (e) { return false; }
  };

  // Hiring manager call: offer 3 times on 3 different days; the hiring manager picks the one that suits them
  function sendOptions() {
    const b = state.booking["hiring-manager"];
    if (b.options.length < 3) return;
    b.options.sort((x, y) => (x.date + String(SLOT_TIMES.indexOf(x.time)).padStart(2, "0")).localeCompare(y.date + String(SLOT_TIMES.indexOf(y.time)).padStart(2, "0")));
    // Until there's a backend, the hiring manager "picks" the earliest of your 3 times right away
    Object.assign(b, { date: b.options[0].date, time: b.options[0].time, confirmed: true });
  }
  function pickThree(cfg) {
    const kind = "hiring-manager", b = state.booking[kind], { end } = bookingWindow(kind), who = firstName(cfg.remote.name);
    const view = b.date && slotsFor(kind, b.date).length ? b.date : null; // the day whose times are showing
    const month = bookingMonth(kind);
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const lead = first.getDay(), /* Sunday-first grid */ days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const startMonth = firstOpenMonth(bookingWindow(kind), (ds) => slotsFor(kind, ds).length > 0);
    const canPrev = first > startMonth, canNext = new Date(first.getFullYear(), first.getMonth() + 1, 1) <= end;
    const optOn = (ds) => b.options.find((o) => o.date === ds);
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="k-cal-day is-blank"></span>');
    for (let n = 1; n <= days; n++) {
      const ds = ymd(new Date(month.getFullYear(), month.getMonth(), n)), open = slotsFor(kind, ds).length > 0, sel = view === ds, has = !!optOn(ds);
      cells.push(open
        ? `<button type="button" class="${cx("k-cal-day is-open", has && "has-times", sel && "is-selected")}" data-action="cal-day" data-kind="${kind}" data-date="${ds}" aria-pressed="${sel}" aria-label="${prettyDay(ds)}${has ? ", one of your times" : ""}">${n}</button>`
        : `<span class="k-cal-day" aria-hidden="true">${n}</span>`);
    }
    const full = b.options.length >= 3, mine = view ? optOn(view) : null;
    const times = view ? slotsFor(kind, view) : [];
    const slot = (i) => { const o = b.options[i];
      return o ? `<li class="k-pick3-item"><span class="k-pick3-n">${i + 1}</span><span class="k-pick3-text"><span class="font-medium">${esc(shortDay(o.date))}</span><span class="text-sm text-muted-foreground">${o.time} CT</span></span><button type="button" data-action="pick3-remove" data-index="${i}" class="rounded-full p-1 text-muted-foreground hover:text-foreground" aria-label="Remove ${esc(prettyDay(o.date))} at ${o.time}">${icon("x", "size-4")}</button></li>`
        : `<li class="k-pick3-item is-empty"><span class="k-pick3-n">${i + 1}</span><span class="text-sm text-muted-foreground">Pick a day and time</span></li>`; };
    return `<section aria-label="Offer 3 times" class="${cx("rounded-2xl border bg-card p-8", anim("animate-in fade-in duration-500"))}">
      <p class="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">${icon("calendar-check", "size-4")}Offer 3 times</p>
      <h2 class="font-serif text-3xl leading-tight">When works for you?</h2>
      <p class="mt-2 text-base text-muted-foreground">Pick 3 times on 3 different days. ${esc(who)} will choose the one that works best for her.${state.booking.psychologist.confirmed ? ` Days open after your conversation with Marcus on ${esc(shortDay(state.booking.psychologist.date))}.` : ""}</p>
      <div class="k-cal mt-6">
        <div>
          <div class="k-cal-head">
            <button type="button" class="k-cal-nav" data-action="cal-month" data-kind="${kind}" data-dir="-1"${canPrev ? "" : " disabled"} aria-label="Previous month">${icon("chevron-left", "size-4")}</button>
            <p class="font-serif text-lg">${month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
            <button type="button" class="k-cal-nav" data-action="cal-month" data-kind="${kind}" data-dir="1"${canNext ? "" : " disabled"} aria-label="Next month">${icon("chevron-right", "size-4")}</button>
          </div>
          <div class="k-cal-grid">${["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => `<span class="k-cal-dow">${d}</span>`).join("")}${cells.join("")}</div>
          <p class="mt-3 flex items-center gap-4 text-xs text-muted-foreground"><span class="flex items-center gap-2"><span class="k-cal-key"></span>Available</span><span class="flex items-center gap-2"><span class="k-cal-key has-times"></span>One of your times</span></p>
        </div>
        <div class="k-cal-times">
          ${view
            ? `<p class="mb-3 text-sm font-medium">${esc(prettyDay(view))}</p>
               ${full && !mine ? `<p class="mb-3 text-xs text-muted-foreground">You’ve picked 3 times. Remove one to pick this day instead.</p>` : ""}
               <div class="flex flex-col gap-2">${times.map((t) => { const on = !!mine && mine.time === t; return `<button type="button" class="${cx("k-cal-time", on && "is-selected")}" data-action="pick3-time" data-date="${view}" data-time="${t}" aria-pressed="${on}"${full && !mine ? " disabled" : ""}>${t}</button>`; }).join("")}</div>`
            : `<div class="k-cal-empty">${icon("calendar-check", "size-6")}<p>Choose a day to see open times.</p></div>`}
        </div>
      </div>
      <div class="mt-6 border-t pt-6">
        <p class="mb-3 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Your 3 times</p>
        <ol class="k-pick3-list">${[0, 1, 2].map(slot).join("")}</ol>
      </div>
      <div class="mt-6 flex items-center justify-between border-t pt-6">
        <p class="flex items-center gap-2 text-xs text-muted-foreground">${icon("clock", "size-3.5")}Times shown in Central Time (CT)</p>
        ${button({ size: "lg", className: "csg-cta h-11 gap-2 rounded-full px-5", attrs: `data-action="pick3-send"${full ? "" : " disabled"}`, content: icon("send", "size-4") + (full ? `Send my 3 times to ${esc(who)}` : `Pick ${3 - b.options.length} more time${3 - b.options.length === 1 ? "" : "s"}`) })}
      </div>
    </section>`;
  }
  function bookingCalendar(kind, cfg) {
    const b = state.booking[kind], { end } = bookingWindow(kind);
    const month = bookingMonth(kind);
    const first = new Date(month.getFullYear(), month.getMonth(), 1);
    const lead = first.getDay(); // Sunday-first grid
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const startMonth = firstOpenMonth(bookingWindow(kind), (ds) => slotsFor(kind, ds).length > 0);
    const canPrev = first > startMonth, canNext = new Date(first.getFullYear(), first.getMonth() + 1, 1) <= end;
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push('<span class="k-cal-day is-blank"></span>');
    for (let n = 1; n <= days; n++) {
      const ds = ymd(new Date(month.getFullYear(), month.getMonth(), n)), open = slotsFor(kind, ds).length > 0, sel = b.date === ds;
      cells.push(open
        ? `<button type="button" class="${cx("k-cal-day is-open", sel && "is-selected")}" data-action="cal-day" data-kind="${kind}" data-date="${ds}" aria-pressed="${sel}" aria-label="${prettyDay(ds)}">${n}</button>`
        : `<span class="k-cal-day" aria-hidden="true">${n}</span>`);
    }
    const times = b.date ? slotsFor(kind, b.date) : [];
    const who = cfg.remote.name;
    return `<section aria-label="Book your ${kind === "psychologist" ? "psychologist" : "hiring manager"} interview" class="${cx("rounded-2xl border bg-card p-8", anim("animate-in fade-in duration-500"))}">
      <p class="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">${icon("calendar-check", "size-4")}Book your time</p>
      <h2 class="font-serif text-3xl leading-tight">When works for you?</h2>
      <p class="mt-2 text-base text-muted-foreground">Pick a day and time to meet ${esc(who)}. ${LENGTH[kind]}, by video in Katalyzr.${kind === "hiring-manager" && state.booking.psychologist.confirmed ? ` Days open after your conversation with Marcus on ${esc(shortDay(state.booking.psychologist.date))}.` : ""}</p>
      <div class="k-cal mt-6">
        <div>
          <div class="k-cal-head">
            <button type="button" class="k-cal-nav" data-action="cal-month" data-kind="${kind}" data-dir="-1"${canPrev ? "" : " disabled"} aria-label="Previous month">${icon("chevron-left", "size-4")}</button>
            <p class="font-serif text-lg">${month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
            <button type="button" class="k-cal-nav" data-action="cal-month" data-kind="${kind}" data-dir="1"${canNext ? "" : " disabled"} aria-label="Next month">${icon("chevron-right", "size-4")}</button>
          </div>
          <div class="k-cal-grid">${["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => `<span class="k-cal-dow">${d}</span>`).join("")}${cells.join("")}</div>
          <p class="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><span class="k-cal-key"></span>Available</p>
        </div>
        <div class="k-cal-times">
          ${b.date
            ? `<p class="mb-3 text-sm font-medium">${esc(prettyDay(b.date))}</p>
               <div class="flex flex-col gap-2">${times.map((t) => `<button type="button" class="${cx("k-cal-time", b.time === t && "is-selected")}" data-action="cal-time" data-kind="${kind}" data-time="${t}" aria-pressed="${b.time === t}">${t}</button>`).join("")}</div>`
            : `<div class="k-cal-empty">${icon("calendar-check", "size-6")}<p>Choose a day to see open times.</p></div>`}
        </div>
      </div>
      <div class="mt-6 flex items-center justify-between border-t pt-6">
        <p class="flex items-center gap-2 text-xs text-muted-foreground">${icon("clock", "size-3.5")}Times shown in Central Time (CT)</p>
        ${button({ size: "lg", className: "csg-cta h-11 gap-2 rounded-full px-5", attrs: `data-action="cal-confirm" data-kind="${kind}"${b.date && b.time ? "" : " disabled"}`, content: icon("check", "size-4") + (b.date && b.time ? `Book ${esc(shortDay(b.date))} at ${b.time}` : "Pick a day and time") })}
      </div>
    </section>`;
  }

  function interviewScreen(kind) {
    const cfg = INTERVIEWS[kind], a = state.applicant, hl = connection(a, MATCH).highlight;
    return `<div>
      <div class="flex items-end justify-between">${pageHeading({ eyebrow: cfg.eyebrow, title: esc(cfg.title), description: cfg.description })}${goBetween(state.call.joined, "mb-8")}</div>
      ${kind === "psychologist" ? `<button type="button" data-action="modal" data-modal="why-psych" class="-mt-4 mb-8 inline-flex items-center gap-2 text-sm font-medium text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary">${icon("circle-help", "size-4")}Why talk to a psychologist first?</button>` : ""}
      ${kind === "psychologist" && !state.call.joined && !state.call.ended ? endEarlyLink() : ""}
      <div class="grid grid-cols-[280px_minmax(0,1fr)] items-start gap-8">
        <aside aria-label="Who's here" class="flex flex-col gap-3">
          ${kind === "psychologist" ? advocateCard() : profileCard(MATCH, { label: "Your match", variant: "compact" })}
          <div class="rounded-xl border bg-card/70 p-4">
            <p class="mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">${icon("list-checks", "size-3.5 text-brass")}What you'll cover</p>
            <ol class="flex flex-col gap-2 text-sm">${cfg.agenda.map((x, i) => `<li class="flex gap-2"><span class="font-serif text-brass">${i + 1}.</span>${esc(x)}</li>`).join("")}</ol>
          </div>
          ${kind === "psychologist" ? profileCard(MATCH, { label: "Who Marcus introduces you to", variant: "compact" }) : ""}
          ${profileCard(a, { label: "You", variant: "compact" })}
          <p class="flex items-center gap-1.5 px-1 text-xs text-muted-foreground">${icon("sparkles", "size-3.5 text-brass")}${hl.size} shared traits on your cards</p>
          ${kind === "hiring-manager" && state.brief.approved ? `<p class="flex items-center gap-1.5 px-1 text-xs text-muted-foreground">${icon("circle-check", "size-3.5 text-primary")}${esc(firstName(MATCH.name))} has read your approved Mindset brief</p>` : ""}
        </aside>
        ${kind === "psychologist" && state.call.ended ? (state.brief.ready ? safe("Mindset brief", mindsetBrief) : briefPending()) : state.call.joined ? safe("video call", () => videoCall(cfg)) : !state.booking[kind].confirmed ? `<div>${kind === "hiring-manager" ? safe("pick 3 times", () => pickThree(cfg)) : safe("booking calendar", () => bookingCalendar(kind, cfg))}${kind === "psychologist" ? whoBenefits() : ""}</div>` : `<div><section aria-label="Join the call" class="k-booked flex aspect-video flex-col items-center justify-center gap-6 rounded-2xl bg-card p-10 text-center">
          <div class="flex items-center -space-x-4">
            ${avatar(a, "size-20 rounded-full border-4 border-card")}${avatar(cfg.remote, "size-20 rounded-full border-4 border-card")}${kind === "hiring-manager" ? avatar(PSYCH, "size-20 rounded-full border-4 border-card") : ""}
          </div>
          <div>
            <p class="flex items-center justify-center gap-2 text-sm text-muted-foreground">${icon("calendar-check", "size-4")}Booked for ${esc(prettyDay(state.booking[kind].date))} · ${state.booking[kind].time} CT</p>
            <p class="mt-2 font-serif text-3xl">You’re booked with ${esc(cfg.remote.name)}.</p>
            ${kind === "hiring-manager" && state.booking[kind].options.length ? `<p class="mt-1 text-sm text-muted-foreground">${esc(firstName(cfg.remote.name))} picked this from the 3 times you offered.</p>` : ""}
            ${LENGTH[kind] ? `<p class="k-length mt-3">${icon("clock", "size-4")}About ${LENGTH[kind]}</p>` : ""}
            <p class="mt-2 text-sm text-muted-foreground">${callIsOpen(kind) ? "In the real Katalyzr, this opens at your booked time." : `The call opens at ${state.booking[kind].time} on ${esc(prettyDay(state.booking[kind].date))}. We’ll email a reminder the day before.`}</p>
          </div>
          <div class="flex items-center gap-3">
            ${button({ size: "lg", className: cx("h-12 gap-2 rounded-full px-6 text-base", callIsOpen(kind) && "csg-cta"), attrs: `data-action="join"${callIsOpen(kind) ? "" : ' disabled title="Opens at your booked time"'}`, content: icon(callIsOpen(kind) ? "video" : "lock", "size-4") + "Join video call" })}
            ${button({ variant: "outline", className: "h-12 gap-2 rounded-full px-5 text-base", attrs: `data-action="cal-reschedule" data-kind="${kind}"`, content: icon("calendar-check", "size-4") + "Change date" })}
          </div>
        </section></div>`}
      </div></div>`;
  }

  function completeScreen() {
    const c = connection(state.applicant, MATCH);
    return `<div>
      <div class="mb-10 flex flex-col items-center text-center">
        <p class="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-primary">${icon("party-popper", "size-4")}Introduction complete</p>
        <h1 class="max-w-3xl font-serif text-6xl leading-[1.05] text-balance">That's it. You've been introduced.</h1>
        <p class="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground text-pretty">${esc(firstName(MATCH.name))} and you now have each other's details. Whatever happens next is between the two of you. Marcus is around as a sounding board until you find the right match.</p>
        ${goBetween(false, "mt-6")}
        <a href="${HOME_URL}" data-slot="button" class="${merge(cx(BTN_BASE, BTN_VARIANT.default, BTN_SIZE.lg, "csg-cta mt-8 h-12 gap-2 rounded-full px-6 text-base"))}">${icon("house", "size-4")}Take me home${icon("arrow-right", "size-4")}</a>
        ${endIntroLink()}
      </div>
      ${threeColumns(
        profileCard(state.applicant, { label: "You", highlight: c.highlight }),
        connectionPanel(c, button({ variant: "outline", className: "w-full gap-2 rounded-full", attrs: 'data-action="restart"', content: icon("rotate-ccw", "size-4") + "Restart prototype" })),
        profileCard(MATCH, { label: "Your match", highlight: c.highlight })
      )}</div>`;
  }

  function screen() {
    if (!state.account.signedIn) return accountScreen();
    switch (state.step) {
      case "welcome": return state.optedOut ? optedOutScreen() : welcomeScreen();
      case "build": return buildScreen();
      case "waiting": return waitingScreen();
      case "match": return matchScreen();
      case "episode": return episodeScreen();
      case "psychologist": return interviewScreen("psychologist");
      case "hiring-manager": return interviewScreen("hiring-manager");
      case "complete": return completeScreen();
    }
  }

  /* ---------- Error handling ---------- */
  // Read an uploaded photo as a small JPEG data URL, so it's saved with the card and survives a refresh
  function readPhoto(file, done) {
    const fail = () => { state.photoError = "That photo couldn’t be read. Try a JPG or PNG image."; render(); };
    if (!file || !/^image\//.test(file.type)) return fail();
    const reader = new FileReader();
    reader.onerror = fail;
    reader.onload = () => {
      const img = new Image();
      img.onerror = fail;
      img.onload = () => {
        try {
          const scale = Math.min(1, 640 / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          state.photoError = "";
          done(c.toDataURL("image/jpeg", 0.85));
        } catch (e) { fail(); }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  // Draw one part of a page; if it throws, show a small "couldn't load" box instead of breaking the page
  function safe(label, draw) {
    try { return draw(); }
    catch (err) {
      console.error(`Katalyzr: ${label} failed to load`, err);
      return `<div class="k-error-box" role="alert">${icon("circle-help", "size-5")}<div><p class="font-medium">The ${esc(label)} couldn’t load.</p><p class="text-sm text-muted-foreground">Your progress is saved. Try again, or keep going with the rest of the page.</p></div><button type="button" data-action="retry" class="k-error-retry">Try again</button></div>`;
    }
  }
  // Whole-page fallback if a step can't be drawn at all
  function errorScreen() {
    const prev = STEPS[STEPS.indexOf(state.step) - 1];
    return `<div class="flex min-h-screen min-w-[1200px] flex-col">
      <header class="csg-header border-b"><div class="mx-auto flex max-w-7xl items-center px-8 py-4"><div class="flex items-center gap-3">${CSG_MARK}<span class="font-serif text-2xl tracking-tight">Katalyzr</span></div></div></header>
      <main class="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center py-16 text-center">
        ${iconTile("circle-help", "size-16")}
        <h1 class="mt-6 font-serif text-4xl leading-tight">Something went wrong on this step.</h1>
        <p class="mt-3 text-base text-muted-foreground">Don’t worry, your card and progress are saved. Try loading the step again, or go back one step.</p>
        <div class="mt-8 flex items-center gap-3">
          ${button({ size: "lg", className: "csg-cta h-11 rounded-full px-5", attrs: 'data-action="retry"', content: "Try again" })}
          ${prev ? button({ variant: "outline", className: "h-11 rounded-full px-5", attrs: `data-action="goto" data-step="${prev}"`, content: "Go back a step" }) : ""}
          <button type="button" data-action="restart" class="text-sm text-muted-foreground underline decoration-dotted underline-offset-4">Start over</button>
        </div>
      </main></div>`;
  }
  // If any image fails to load (missing file, bad link, expired upload), swap in a placeholder
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !root.contains(img)) return;
    const box = document.createElement("div");
    box.className = img.className + " k-img-fallback";
    box.textContent = img.dataset.fallback || "";
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", img.alt || "Image unavailable");
    img.replaceWith(box);
  }, true);

  /* ---------- Render (keeps focus and cursor position across re-renders) ---------- */
  const root = document.getElementById("root");
  function render(withAnimation = false) {
    const active = document.activeElement;
    const focusId = active && active.id;
    let selStart = null, selEnd = null;
    try { selStart = active.selectionStart; selEnd = active.selectionEnd; } catch (e) { /* not a text field */ }
    animate = withAnimation;
    try { root.innerHTML = shell(screen()) + modal(); }
    catch (err) { console.error("Katalyzr: this step couldn’t be drawn", err); root.innerHTML = errorScreen(); }
    animate = false;
    saveProgress();
    if (focusId) {
      const el = document.getElementById(focusId);
      if (el && !el.disabled) {
        el.focus({ preventScroll: true });
        try { if (selStart !== null) el.setSelectionRange(selStart, selEnd); } catch (e) { /* number inputs */ }
      }
    }
  }

  /* ---------- Timers per step ---------- */
  function startStepTimers() {
    if (state.step === "episode") {
      timers.push(setInterval(() => {
        if (!state.player.playing) return;
        state.player.time = Math.min(EPISODE_LENGTH, state.player.time + 0.25 * state.player.speed);
        afterTimeChange();
      }, 250));
    }
  }
  function startCallTimer() {
    timers.push(setInterval(() => {
      state.call.seconds++;
      const el = document.getElementById("call-time");
      if (el) { el.textContent = fmt(state.call.seconds); el.setAttribute("aria-label", `Call duration ${fmt(state.call.seconds)}`); }
    }, 1000));
  }

  /* ---------- Fill from LinkedIn ---------- */
  // LinkedIn doesn't let other sites read a profile from its link, so testers upload the PDF LinkedIn makes
  // ("More → Save to PDF"). katalyzr/linkedin-pdf.js reads it in the browser; nothing is uploaded.
  const LI_URL = /(?:www\.)?linkedin\.com\/in\/[\w%-]+/i;
  async function importLinkedInPdf(file) {
    const li = state.linkedin;
    if (li.status === "loading") return;
    li.error = ""; li.errorField = "";
    const url = li.url.trim();
    if (url && !LI_URL.test(url)) {
      li.error = "That link doesn’t look like a LinkedIn profile. It should look like linkedin.com/in/your-name."; li.errorField = "url";
      return render();
    }
    if (!/\.pdf$/i.test(file.name || "") && file.type !== "application/pdf") {
      li.error = "That file isn’t a PDF. On your LinkedIn profile, use More → Save to PDF, then choose the file it downloads.";
      return render();
    }
    if (!LI) { li.error = "The LinkedIn reader didn’t load. Refresh the page and try again, or fill in your card by hand."; return render(); }
    li.status = "loading"; li.fileName = file.name || "your PDF"; render();
    try {
      const profile = await LI.readFile(file);
      if (!profile.name || !(profile.experiences.length || profile.url || profile.topSkills.length)) throw new Error("not-linkedin");
      const r = LI.toCard(profile, { personalSkills: PERSONAL_SKILLS });
      const notes = [...r.notes];
      if (url && profile.url && !LI.sameProfile(url, profile.url))
        notes.push(`Heads up: this PDF is from ${profile.url.replace(/^https?:\/\/(www\.)?/, "")}, not the link you entered. Make sure it’s your own profile.`);
      if (!url && profile.url) li.url = profile.url;
      const { linkedinUrl, ...patch } = r.patch;
      state.applicant = cleanApplicant({ ...state.applicant, ...patch, linkedinUrl: li.url.trim() || linkedinUrl || state.applicant.linkedinUrl });
      li.result = { filled: r.filled, missing: r.missing, notes };
      li.imported = true; state.modal = null; state.showErrors = false;
    } catch (e) {
      console.warn("Katalyzr: couldn't read the LinkedIn PDF", e);
      li.error = e && e.message === "not-linkedin"
        ? "This PDF doesn’t look like a LinkedIn profile. On your profile, use More → Save to PDF, then upload the file it downloads."
        : "We couldn’t read that PDF. Try saving it from LinkedIn again, or fill in your card by hand.";
    }
    li.status = "idle";
    render();
  }

  /* ---------- Events ---------- */
  function addChip(key) {
    const g = chipGroups()[key], v = (state.chipDrafts[key] || "").trim();
    if (!v || g.selected.length >= g.max || g.selected.some((s) => s.toLowerCase() === v.toLowerCase())) return;
    state.chipDrafts[key] = "";
    g.set([...g.selected, v]);
  }
  root.addEventListener("click", (e) => {
    try { handleClick(e); } catch (err) { console.error("Katalyzr: that action failed", err); root.innerHTML = errorScreen(); }
  });
  function handleClick(e) {
    const el = e.target.closest("[data-action]");
    if (!el || el.disabled) return;
    const { action } = el.dataset;
    const p = state.player, c = state.call;
    switch (action) {
      case "goto": return goTo(el.dataset.step);
      case "restart": return restart();
      case "mindset-request": return MINDSETS.openRequest(me().username, render);
      case "acc-show": state.account.show = !state.account.show; return render();
      case "acc-guest": { const g = ACC.find("guest"); if (g) finishSignIn(g); return; }
      case "sign-out": return signOut();
      case "retry": return render();
      case "modal": state.modal = el.dataset.modal; state.linkedin.error = ""; state.linkedin.errorField = ""; render(); { const m = document.querySelector(".k-modal input[type=url]") || document.querySelector(".k-modal button, .k-modal input"); if (m) m.focus(); } return;
      case "close-modal": state.modal = null; return render();
      case "confirm-optout": state.optedOut = true; state.modal = null; render(true); return window.scrollTo({ top: 0, behavior: "smooth" });
      case "undo-optout": state.optedOut = false; state.optOutReason = ""; return render(true);
      case "flip": {
        if (state.flipped) return;
        state.flipped = true;
        const card = el.closest(".flip-card");
        if (card) card.classList.add("is-flipped"); // animate the flip first,
        return setTimeout(() => { if (state.step === "waiting") render(); }, 800); // then show the next button
      }
      case "fill-sample": if (!isDev()) return; state.applicant = cleanApplicant({ ...sampleFor(me()), linkedinUrl: state.applicant.linkedinUrl }); return render();
      case "li-dismiss": state.linkedin.imported = false; return render();
      case "sample-photo": state.photoError = ""; return updateApplicant({ photo: me().demo ? sampleFor(me()).photo : ACC.initialsPhoto(state.applicant.name.trim() || "You") }); // testers: initials from the name they typed
      case "chip": {
        const g = chipGroups()[el.dataset.key], v = el.dataset.value;
        if (g.selected.includes(v)) g.set(g.selected.filter((s) => s !== v));
        else if (g.selected.length < g.max) g.set([...g.selected, v]);
        return;
      }
      case "chip-add": return addChip(el.dataset.key);
      case "play": p.playing = !p.playing; return render();
      case "speed": { const speeds = [1, 1.25, 1.5, 2]; p.speed = speeds[(speeds.indexOf(p.speed) + 1) % speeds.length]; return render(); }
      case "seek-rel": return seek(p.time + Number(el.dataset.delta));
      case "chapter": p.time = Number(el.dataset.start); p.playing = true; return render();
      case "listened": state.episodeListened = true; return render();
      case "join": c.joined = true; render(true); return startCallTimer();
      case "cal-month": {
        const b = state.booking[el.dataset.kind], cur = bookingMonth(el.dataset.kind);
        b.month = ymd(new Date(cur.getFullYear(), cur.getMonth() + Number(el.dataset.dir), 1));
        return render();
      }
      case "cal-day": { const b = state.booking[el.dataset.kind]; b.date = el.dataset.date; b.time = null; return render(); }
      case "cal-time": state.booking[el.dataset.kind].time = el.dataset.time; return render();
      case "pick3-time": { // one time per day: picking another time on the same day swaps it; picking it again removes it
        const b = state.booking["hiring-manager"], d = el.dataset.date, t = el.dataset.time, i = b.options.findIndex((o) => o.date === d);
        if (i >= 0) { if (b.options[i].time === t) b.options.splice(i, 1); else b.options[i] = { date: d, time: t }; }
        else if (b.options.length < 3) b.options.push({ date: d, time: t });
        return render();
      }
      case "pick3-remove": state.booking["hiring-manager"].options.splice(Number(el.dataset.index), 1); return render();
      case "pick3-send": sendOptions(); render(true); window.scrollTo({ top: 0, behavior: "smooth" }); return;
      case "cal-confirm": { const b = state.booking[el.dataset.kind]; if (b.date && !isUpcoming(b.date)) { b.date = null; b.time = null; return render(); } if (b.date && b.time) { b.confirmed = true; render(true); window.scrollTo({ top: 0, behavior: "smooth" }); } return; }
      case "cal-reschedule": { const b = state.booking[el.dataset.kind]; b.confirmed = false; b.skipped = false; return render(); }
      case "end-call":
        if (state.step === "psychologist") { clearTimers(); c.joined = false; c.ended = true; render(true); return window.scrollTo({ top: 0, behavior: "smooth" }); }
        return goTo(el.dataset.next);
      case "brief-open": state.brief.ready = true; render(true); return window.scrollTo({ top: 0, behavior: "smooth" });
      case "end-intro": window.location.href = HOME_URL; return;
      case "brief-edit": state.brief.editing = true; render(); { const t = document.getElementById("brief-note"); if (t) t.focus(); } return;
      case "brief-check": {
        const b = state.brief, i = el.dataset.i;
        b.checks = { ...b.checks, [i]: el.dataset.ans };
        // "Not quite" opens the note to Marcus, started with the point they flagged
        if (el.dataset.ans === "no" && !b.noteSent) {
          b.editing = true;
          if (!b.note.trim()) b.note = `“${el.dataset.title}” doesn’t sound like me: `;
          render(); const t = document.getElementById("brief-note"); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } return;
        }
        return render();
      }
      case "brief-cancel": state.brief.editing = false; return render();
      case "brief-send": if (!state.brief.note.trim()) return; state.brief.editing = false; state.brief.noteSent = true; return render();
      case "brief-approve": state.brief.approved = true; state.brief.editing = false; return render();
      case "toggle-mic": c.mic = !c.mic; return render();
      case "toggle-cam": c.cam = !c.cam; return render();
      case "toggle-captions": c.captions = !c.captions; return render();
    }
  }
  root.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.field === "experienceYears") { const digits = t.value.replace(/\D/g, "").slice(0, 2); if (digits !== t.value) t.value = digits; return updateApplicant({ experienceYears: digits }); }
    if (t.dataset.field) return updateApplicant({ [t.dataset.field]: t.value });
    if (t.id === "brief-note") { state.brief.note = t.value; return; }
    if (t.dataset.acc) { state.account[t.dataset.acc] = t.value; state.account.errors = {}; return render(); }
    if (t.id === "li-url") { state.linkedin.url = t.value; if (state.linkedin.errorField === "url") { state.linkedin.error = ""; state.linkedin.errorField = ""; render(); } return; }
    if (t.dataset.chipInput) { state.chipDrafts[t.dataset.chipInput] = t.value; return render(); }
    if (t.id === "episode-scrubber") return seek(Number(t.value));
  });
  root.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "step-select") {
      if (!isDev()) return;
      return goTo(t.value);
    }
    if (t.name === "optout-reason") { state.optOutReason = t.value; return; }
    if (t.id === "f-photo" && t.files && t.files[0]) return readPhoto(t.files[0], (url) => updateApplicant({ photo: url }));
    if (t.id === "li-pdf" && t.files && t.files[0]) { const f = t.files[0]; t.value = ""; return importLinkedInPdf(f); }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.modal && state.linkedin.status !== "loading") { state.modal = null; render(); }
    if (e.key === "Enter" && e.target.id === "li-url") { e.preventDefault(); const f = document.querySelector('label[for="li-pdf"]'); if (f) f.focus(); }
  });
  root.addEventListener("keydown", (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.chipInput && e.key === "Enter" && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); addChip(t.dataset.chipInput); }
  });
  root.addEventListener("toggle", (e) => { if (e.target.id === "chapters") state.player.chaptersOpen = e.target.open; }, true);
  root.addEventListener("submit", (e) => {
    if (e.target.id === "account-form") { e.preventDefault(); return submitAccount(); }
    if (e.target.id !== "build-form") return;
    e.preventDefault();
    if (checklist(state.applicant).every((c) => c.done)) goTo("waiting");
    else { state.showErrors = true; render(); }
  });

  // When the booked time arrives while someone is on the page, unlock "Join video call"
  setInterval(() => {
    const k = state.step;
    if ((k === "psychologist" || k === "hiring-manager") && !state.call.joined && !state.modal && state.booking[k].confirmed && !state.booking[k].skipped) {
      const btn = document.querySelector('[data-action="join"]');
      if (btn && btn.disabled && callIsOpen(k)) render();
    }
  }, 30000);

  // Start-up: ?restart=1 (used by the homepage's "Back to the first match") starts fresh;
  // otherwise pick up where you left off.
  try {
    const params = new URLSearchParams(location.search);
    // Whoever is signed in on this browser (shared with the homepage)
    const signedIn = ACC.session();
    if (signedIn) { state.account = { ...blankAccount(), signedIn: true, username: signedIn.username }; loadProgress(); }
    if (params.get("restart") === "1") {
      // "Back to the first match" on the homepage: replay the invitation, keeping the tester signed in and their card
      if (signedIn) { clearProgress(); freshJourney(true); }
      params.delete("restart");
      history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params : "") + location.hash);
    } else if (!signedIn) {
      if (takeHandoff()) { /* arrived signed in from the hiring manager prototype's sign-in page */ }
    }
  } catch (e) { /* bad URL or storage unavailable: start fresh */ }
  window.addEventListener("pagehide", saveProgress); // keeps podcast progress when leaving or refreshing

  render(true);
  startStepTimers();
})();
