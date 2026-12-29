/* Katalyzr homepage — HIRING MANAGER side. A copy of the applicant homepage (../home/), set up so "you" is the
   signed-in hiring manager and your match is the candidate (Jordan), with wording for hiring managers.
   Reached from the end of the hiring manager introduction ("Take me home").
   Layout follows Fianna's sketch: CSG header and four tiles (Your Matches, Episodes,
   Your Profile, Settings). Each sub-page has a Home button to come back. Same branding as Prototype 3.
   Opened from the end of Prototype 3 with ?stage=introduced, it shows the introduction as complete.
   Rules from the INFO 490 brief: invite-only, no browsing jobs or applicants, matches are made
   by CSG, opt out at any time, past matches kept only if the user opts in, desktop-only. */
(function () {
  "use strict";

  /* ---------- Who is signed in (the hiring manager side's sign-in, ../hiring-manager/) ---------- */
  const ACC = window.KatalyzrAccounts || null;
  const HM_SESSION_KEY = "katalyzr-manager-session-v1"; // same key as ../hiring-manager/app.js
  const HM_SAVE_KEY = "katalyzr-manager-v2"; // the hiring manager's saved progress (holds their card)
  const sessionUser = (() => { try { const s = JSON.parse(sessionStorage.getItem(HM_SESSION_KEY)); return s && typeof s.username === "string" ? s.username : ""; } catch (e) { return ""; } })();
  const ACCOUNT = ACC && sessionUser ? ACC.find(sessionUser) : null;
  if (!ACCOUNT || ACCOUNT.role !== "manager") { location.replace("../hiring-manager/"); return; } // not signed in as a hiring manager

  const MINDSETS = window.KatalyzrMindsets; // primary and secondary mindset (../mindsets.js)

  /* ---------- Data ---------- */
  // You: Elena's sample card, used when you haven't built your card yet on the hiring manager side
  const APPLICANT = {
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
    industry: "Robotics",
  };
  // Your match: the candidate, Jordan (named HIRING_MANAGER because this file is a copy of the applicant homepage)
  const HIRING_MANAGER = {
    photo: "images/applicant-sample.jpg",
    name: "Jordan Ellis",
    role: "Head of Operations",
    company: "Lumen Health",
    skills: ["Systems thinking", "Operations", "Team building", "Data analysis", "Negotiation"],
    experienceYears: "11",
    experience: "Scaled two healthtech startups from seed to Series C; built ops teams from 3 to 60.",
    values: ["Candor", "Ownership", "Curiosity", "Craft"],
    workingStyle: ["Async-first", "Written decisions", "Deep work blocks"],
    personality: ["Direct", "Calm under pressure", "Curious"],
    industry: "Health care", mindsetKey: "jordan",
  };
  const PSYCH = { name: "Dr. Marcus Hale", photo: "images/psychologist.jpg" };
  const PODCAST = "Uncommon Operator";

  // How far along the hiring manager is. The end of the hiring manager introduction links here with ?stage=introduced.
  const INTRODUCED = new URLSearchParams(location.search).get("stage") === "introduced";

  // The hiring manager's steps, from recording the podcast to deciding on the candidate
  const JOURNEY = [
    { title: `Recorded your ${PODCAST} episode`, note: "Oct 28 · with Karrie Sullivan", done: true },
    { title: "Accepted Karrie’s invitation", note: "Nov 2", done: true },
    { title: "Built your card and set your schedule", note: "Nov 3", done: true },
    { title: "Matched with Jordan Ellis", note: "Chosen by hand by CSG", done: true },
    { title: "Read Jordan’s Mindset brief", note: "Nov 11 · Written by Dr. Marcus Hale", done: true },
    INTRODUCED
      ? { title: "Introduction with Jordan", note: "Nov 12", done: true }
      : { title: "Introduction with Jordan", note: "Scheduled · Thu, Nov 12 · 2:00 PM", current: true },
    INTRODUCED
      ? { title: "Your decision", note: "Nov 13 · You said yes. Culminate is sharing next steps", done: true }
      : { title: "Your decision", note: "After your conversation with Jordan" },
  ];

  // Past candidates (sample). Kept because match history is on, so they show in Your Matches.
  const PAST_MATCHES = [
    {
      id: "daniel", status: "ended", when: "Aug 2026",
      outcome: "You met Daniel and decided not to move forward. Culminate used your reason to choose your next candidate.",
      person: { photo: null, name: "Daniel Okafor", role: "VP of Operations", company: "Northwind Logistics", experienceYears: "14", experience: "Rebuilt Northwind’s fulfillment network across 12 warehouses.", skills: ["Operations", "Data analysis", "Negotiation"], values: ["Ownership", "Speed", "Candor"], workingStyle: ["Highly collaborative", "In-person energy"], personality: ["Direct", "Restless", "Warm"], industry: "Logistics", mindsetKey: "daniel" },
      steps: [
        { title: "Matched with Daniel Okafor", note: "Aug 4", done: true },
        { title: "Read Daniel’s Mindset brief", note: "Aug 11", done: true },
        { title: "Introduction with Daniel", note: "Aug 14", done: true },
        { title: "Introduction ended", note: "You decided not to move forward", ended: true },
      ],
    },
    {
      id: "sofia", status: "ended", when: "Jun 2026",
      outcome: "Sofia chose not to continue after her conversation with Marcus, so you didn’t meet.",
      person: { photo: null, name: "Sofia Lindqvist", role: "Head of People Operations", company: "Brightline Health", experienceYears: "12", experience: "Built Brightline’s people team from 5 to 90 during its Series B.", skills: ["Team building", "Systems thinking"], values: ["Generosity", "Curiosity", "Humility"], workingStyle: ["Highly collaborative", "Written decisions"], personality: ["Warm", "Reflective", "Playful"], industry: "Health care", mindsetKey: "sofia" },
      steps: [
        { title: "Matched with Sofia Lindqvist", note: "Jun 2", done: true },
        { title: "Sofia’s conversation with Dr. Marcus Hale", note: "Jun 9", done: true },
        { title: "Introduction ended", note: "Sofia chose not to continue", ended: true },
      ],
    },
  ];

  // Same choices and limits as "Build your card" in Prototype 3
  const TECH_SKILLS = ["Systems thinking", "Operations", "Product strategy", "Go-to-market", "Marketing strategy", "Brand", "Content and campaigns", "Sales", "Partnerships", "Customer research", "Design", "Data analysis", "Project management", "Finance", "Fundraising", "People and HR", "Engineering leadership"];
  const PERSONAL_SKILLS = ["Team building", "Communication", "Mentoring", "Storytelling", "Negotiation", "Conflict resolution", "Decision-making", "Adaptability", "Public speaking", "Empathy"];
  const VALUES = ["Candor", "Ownership", "Curiosity", "Craft", "Long-term thinking", "Generosity", "Speed", "Humility"];
  const WORKING_STYLES = ["Async-first", "Written decisions", "Deep work blocks", "High autonomy", "Highly collaborative", "In-person energy"];
  const PERSONALITIES = ["Direct", "Warm", "Calm under pressure", "Curious", "Playful", "Restless", "Reflective"];
  function checklist(a) {
    return [
      { label: "Photo", done: !!a.photo },
      { label: "Name & role", done: !!(a.name.trim() && a.role.trim()) },
      { label: "Experience", done: !!(String(a.experienceYears).trim() && a.experience.trim()) },
      { label: "Key skills", done: a.skills.length >= 2 },
      { label: "Values", done: a.values.length >= 2 },
      { label: "Working style", done: a.workingStyle.length >= 1 },
      { label: "Personality", done: a.personality.length >= 3 },
    ];
  }

  /* ---------- Saving (so a refresh keeps your place) ---------- */
  // Prototype: kept in this browser's localStorage, per tester. A real build would save to the account.
  // Everything is kept separately for each tester. The card is shared with the Applicant Prototype.
  const VIEW_KEY = ACC ? ACC.key("katalyzr-hm-home-view-v1", ACCOUNT.username) : "katalyzr-hm-home-view-v1"; // which page you're on, open rows, settings, edit draft
  const str = (v) => (typeof v === "string" ? v : v == null ? "" : String(v));
  const strList = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()) : []);
  // Turns anything (old saves, blank fields, bad data) into a card the pages can safely draw
  function cleanCard(c) {
    c = c && typeof c === "object" ? c : {};
    return {
      photo: typeof c.photo === "string" && c.photo ? c.photo : null,
      name: str(c.name), role: str(c.role), company: str(c.company),
      experienceYears: str(c.experienceYears), experience: str(c.experience),
      skills: strList(c.skills), customPersonalSkills: strList(c.customPersonalSkills),
      values: strList(c.values), workingStyle: strList(c.workingStyle), personality: strList(c.personality),
      industry: str(c.industry), linkedinUrl: str(c.linkedinUrl),
    };
  }
  function readJSON(key) { try { return JSON.parse((ACC ? ACC.STORE : sessionStorage).getItem(key)); } catch (e) { return null; } }
  function writeJSON(key, value) { try { (ACC ? ACC.STORE : sessionStorage).setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; } }
  // The tester's card from the prototype. Nothing saved yet: Jordan gets his sample card, testers start with their name.
  // Your card is the one you built on the hiring manager side (saved in that side's progress); none yet: Elena's sample
  const progressKey = () => ACC.key(HM_SAVE_KEY, ACCOUNT.username);
  function loadCard() {
    const p = ACC ? readJSON(progressKey()) : null, saved = p && p.card;
    if (saved && typeof saved === "object" && str(saved.name).trim()) return cleanCard(saved);
    return cleanCard({ ...APPLICANT, name: ACCOUNT.name || APPLICANT.name });
  }
  function saveCard(card) { // edits here also update your card on the hiring manager side
    if (!ACC) return;
    const p = readJSON(progressKey()) || {};
    if (!writeJSON(progressKey(), { ...p, card })) writeJSON(progressKey(), { ...p, card: { ...card, photo: null } }); // too big a photo: saved without it
  }

  /* ---------- Schedule (../schedule.js, shared with step 2 of the introduction) ---------- */
  const SCHED = window.KatalyzrSchedule;
  function loadSchedule() { const p = ACC ? readJSON(progressKey()) : null; return SCHED.clean(p && p.availability); }
  function saveSchedule() { if (ACC) writeJSON(progressKey(), { ...(readJSON(progressKey()) || {}), availability: state.schedule }); }

  /* ---------- Roles Needed (what the hiring manager is hiring for, sent to Culminate) ---------- */
  // CSG keeps the role on the hiring manager's profile; Karrie uses it to find matches. Until there's a backend,
  // "sent" roles are kept in this browser (per login), and the first one on file is the role from the episode.
  const ROLES_KEY = ACC ? ACC.key("katalyzr-hm-roles-v1", ACCOUNT.username) : "katalyzr-hm-roles-v1";
  const ARRANGEMENTS = ["On-site", "Hybrid", "Remote"];
  const TIMINGS = ["As soon as possible", "In the next 3 months", "In 3–6 months", "Just planning ahead"];
  const ROLE_FROM_EPISODE = {
    title: "Director of Operations", team: "Operations · 12 people, reporting to you", arrangement: "Hybrid",
    mustHaves: ["Systems thinking", "Operations", "Team building"], timing: "In the next 3 months", notes: "",
    source: "episode", sentAt: "",
  };
  function cleanRole(r) {
    r = r && typeof r === "object" ? r : {};
    return {
      title: str(r.title), team: str(r.team), arrangement: ARRANGEMENTS.includes(r.arrangement) ? r.arrangement : "",
      mustHaves: strList(r.mustHaves).slice(0, 4), timing: TIMINGS.includes(r.timing) ? r.timing : "", notes: str(r.notes),
      source: r.source === "you" ? "you" : "episode", sentAt: str(r.sentAt),
    };
  }
  function roleChecklist(r) {
    return [
      { label: "Role title", done: !!r.title.trim() }, { label: "Team", done: !!r.team.trim() },
      { label: "How you’ll work together", done: !!r.arrangement }, { label: "Must-have skills (2–4)", done: r.mustHaves.length >= 2 },
      { label: "When you need someone", done: !!r.timing },
    ];
  }
  function loadRoles() {
    const d = readJSON(ROLES_KEY), onFile = d && d.onFile ? cleanRole(d.onFile) : cleanRole(ROLE_FROM_EPISODE);
    const history = d && Array.isArray(d.history) ? d.history.slice(0, 10).map(cleanRole) : [];
    return { onFile, history, draft: cleanRole(onFile), errors: false, sentNote: false };
  }
  function saveRoles() { writeJSON(ROLES_KEY, { onFile: state.roles.onFile, history: state.roles.history }); }
  const sameRole = (a, b) => ["title", "team", "arrangement", "timing", "notes"].every((k) => a[k].trim() === b[k].trim()) && a.mustHaves.join("|") === b.mustHaves.join("|");

  /* ---------- State ---------- */
  const state = {
    view: "home", // "home" | "matches" | "roles" | "profile" | "settings"
    roles: null, // Roles Needed: { onFile, history, draft, errors, sentNote } (set by loadRoles() below)
    card: loadCard(), // the hiring manager's saved card
    edit: null, // Your Profile: a draft copy of the card while editing, or null
    editErrors: false, // show what's missing after a failed save
    chipDrafts: {}, // text typed into each "Add your own" box
    savedNote: false, // "Card saved" notice
    photoError: "", // shown if an uploaded photo can't be read
    settings: { email: true, keepHistory: true, keepCard: true }, // testers start opted in to keeping match history
    open: { matches: null }, // which match row is expanded in Your Matches
    modal: null, // "optout" or "schedule"
    schedule: null, // when they're free: the same schedule as step 2 of the introduction (set by loadSchedule() below)
    optedOut: false,
  };
  state.roles = loadRoles();
  state.schedule = loadSchedule();
  const me = () => state.card;
  const them = () => HIRING_MANAGER;
  const first = (n) => str(n).trim().split(/\s+/)[0] || "";

  /* ---------- Helpers ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cx = (...a) => a.filter(Boolean).join(" ");
  const ICONS = {
    pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
    upload: '<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    briefcase: '<path d="M12 12h.01"/><path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M22 13a18.15 18.15 0 0 1-20 0"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    heart: '<path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"/>',
    send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    "profile-card": '<path d="M4 6.375h13.5L22 10.875v4.75a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-7.25a2 2 0 0 1 2-2z"/><path d="M17.5 6.375v3a1.5 1.5 0 0 0 1.5 1.5h3"/><circle cx="12" cy="10.4" r="2.1"/><path d="M8.6 15.6a3.4 3.4 0 0 1 6.8 0"/>',
    settings: '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>',
    house: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    "hiring-manager": '<circle cx="8" cy="6" r="3.5"/><path d="M2 21v-1.5A5.5 5.5 0 0 1 7.5 14H11"/><rect x="13" y="11" width="8" height="10.5" rx="1.5"/><path d="M15.5 10.5h3"/><path d="M15.5 15h3"/><path d="M15.5 18h3"/>',
    "user-round": '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    sparkles: '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
    "calendar-check": '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    "log-out": '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
    history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    "circle-check": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    "rotate-ccw": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
    "file-text": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    "notebook-pen": '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/><path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>',
    puzzle: '<path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>',
    smile: '<path d="M15 10V9"/><path d="M16.472 15a6 6 0 0 1-8.943 0"/><path d="M9 10V9"/><circle cx="12" cy="12" r="10"/>',
    brain: '<path d="M12 18V5"/><path d="M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4"/><path d="M17.707 6.294A3 3 0 1 0 12 5a3 3 0 1 0-5.707 1.294"/><path d="M17.996 5.125a4 4 0 0 1 2.526 5.77"/><path d="M18 18a4 4 0 0 0 2-7.465"/><path d="M19.967 17.482a4 4 0 1 1-7.967.517 4 4 0 1 1-7.967-.517"/><path d="M6 18a4 4 0 0 1-2-7.465"/><path d="M6.004 5.125a4 4 0 0 0-2.526 5.77"/>',
  };
  const icon = (name, cls = "") =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cx("lucide lucide-" + name, cls)}" aria-hidden="true">${ICONS[name]}</svg>`;
  const CSG_MARK = '<svg class="csg-logo" viewBox="12 12 83 87" fill="currentColor" aria-hidden="true"><path d="M88.2294 76.422C86.4259 79.2256 84.2551 81.809 81.8027 84.069C80.234 80.7079 78.0577 77.7398 75.4471 75.2555C80.2773 70.3397 83.2049 63.9559 83.7422 57.0278L83.9213 54.7017L59.9854 54.6862C57.598 54.6834 55.6612 56.619 55.6584 59.0055L79.1427 59.0191C78.2633 64.1478 75.806 68.8205 72.0791 72.5001C67.2981 69.1411 61.5248 67.1907 55.4034 67.1526C48.6359 67.1526 43.186 61.3902 43.706 54.5139C44.0898 49.4396 47.8171 45.0835 52.7859 43.9783C55.9592 43.2733 59.1355 43.8831 61.708 45.5265C63.5883 46.7292 66.0274 46.5821 67.741 45.1535C63.8531 40.4857 57.6524 38.3455 51.5044 39.8369C45.191 41.3693 40.3781 46.7428 39.5034 53.1808C38.1723 62.959 45.715 71.3633 55.2155 71.4722V71.4741C65.903 71.4741 75.413 78.2598 78.8821 88.3638L79.8724 91.2513L82.2662 89.3563C87.221 85.4369 91.3334 80.3844 94.1523 74.7475C92.04 73.6916 89.5068 74.438 88.2294 76.422Z"/><path d="M54.4907 79.7455C40.4509 79.7455 29.0742 68.1162 29.488 53.9838C29.8451 41.7951 39.1696 31.4652 51.263 29.9216C58.5299 28.9926 65.63 31.2373 70.9516 35.8953C72.6876 37.4173 75.2688 37.4466 77.041 35.9698C70.4966 28.1103 60.3701 24.1708 50.0312 25.7277C36.2015 27.81 25.6815 39.6703 25.1752 53.6449C24.5717 70.3153 37.9555 84.0676 54.4907 84.0676C59.9719 84.0676 64.5929 87.7745 65.8696 92.9355C62.5044 93.8674 59.0186 94.3369 55.4829 94.3369C33.5909 94.3369 15.8646 76.1607 16.6037 54.1055C17.2679 34.2388 33.148 17.8438 52.9875 16.6096C67.3935 15.7141 80.6913 22.6196 88.2456 34.4562C89.5111 36.4402 92.0478 37.1748 94.1524 36.1239C86.6114 21.0537 71.3056 11.815 54.4072 12.2241C31.0954 12.7872 12.2433 32.1453 12.259 55.462C12.2726 79.285 31.6581 98.659 55.4829 98.659C60.1012 98.659 64.6446 97.9352 68.9914 96.5049L70.6324 95.9643L70.4673 94.2444C69.672 85.9778 62.8025 79.7455 54.4907 79.7455Z"/></svg>';

  function shared(a, b) {
    const set = new Set(b.map((x) => x.toLowerCase()));
    return a.filter((x) => set.has(x.toLowerCase()));
  }
  function overlap(m = HIRING_MANAGER) {
    const a = state.card;
    return { skills: shared(a.skills, m.skills), values: shared(a.values, m.values), style: [...shared(a.workingStyle, m.workingStyle), ...shared(a.personality, m.personality)] };
  }
  // Same mindset-fit score as the prototype's "What you share" ring (applicant/app.js connection())
  function fitScore(m) {
    const a = state.card, keys = ["skills", "values", "workingStyle", "personality"];
    const hits = keys.reduce((n, k) => n + shared(a[k] || [], m[k] || []).length, 0);
    const total = keys.reduce((n, k) => n + (m[k] || []).length, 0);
    return total === 0 ? 0 : Math.min(97, Math.round(58 + (hits / total) * 45));
  }
  function fitRing(score) {
    const circ = 2 * Math.PI * 44;
    return `<div class="k-fit"><div class="k-fit-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" class="k-fit-track"></circle><circle cx="50" cy="50" r="44" class="k-fit-bar" stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - score / 100)}"></circle></svg>
      <div><p class="k-fit-num">${score}%</p><p class="k-fit-label">Mindset fit</p></div></div></div>`;
  }
  const initials = (n) => str(n).split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
  const avatar = (p, cls) => `<div class="${cx("shrink-0 overflow-hidden bg-muted", cls)}">${p.photo ? `<img src="${esc(p.photo)}" alt="" class="size-full object-cover" data-fallback="${esc(initials(p.name))}">` : `<div class="k-initials">${esc(initials(p.name))}</div>`}</div>`;
  // Every candidate, current first. Past ones only if the hiring manager keeps their match history.
  function allMatches() {
    const current = { id: "jordan", status: INTRODUCED ? "introduced" : "current", when: "Nov 2026", person: HIRING_MANAGER, steps: JOURNEY, isCurrent: true };
    return [current, ...(state.settings.keepHistory ? PAST_MATCHES : [])];
  }
  const STATUS = { current: "In progress", introduced: "Introduced", ended: "Ended" };
  // A match as a compact rectangle; click to expand and show its details
  function matchRow(page, m, inner) {
    const open = state.open[page] === m.id, p = m.person;
    return `<div class="${cx("k-row", open && "is-open")}">
      <button type="button" class="k-row-head" data-action="row" data-page="${page}" data-id="${m.id}" aria-expanded="${open}">
        ${avatar(p, "k-row-avatar")}
        <span class="k-row-main"><span class="k-row-name">${esc(p.name)}</span><span class="k-row-sub">${esc([p.role, p.company].filter(Boolean).join(" · "))}</span>${page === "matches" && m.isCurrent ? `<span class="k-row-next">${icon("calendar-check", "size-3.5")}${esc(nextStatus())}</span>` : ""}</span>
        ${page === "matches" ? `<span class="k-fit-pill" title="Mindset fit">${fitScore(p)}% fit</span>` : ""}
        <span class="k-row-when">${esc(m.when)}</span>
        <span class="k-status is-${m.status}">${STATUS[m.status]}</span>
        ${icon("chevron-down", "k-row-chevron")}
      </button>
      ${open ? `<div class="k-row-body">${inner}</div>` : ""}
    </div>`;
  }
  const chips = (items) => `<ul class="k-chips">${items.map((i) => `<li class="k-chip">${esc(i)}</li>`).join("")}</ul>`;

  // Same profile card as the prototype, read-only
  function profileCard(p, label, highlight) {
    const sub = [p.role, p.company].filter(Boolean).join(" · ");
    const list = (title, ic, items) => `<div>
      <p class="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">${icon(ic, "size-3.5 text-brass")}${esc(title)}</p>
      <ul class="flex flex-wrap gap-1.5">${items.length === 0 ? '<li class="rounded-full border border-dashed px-2.5 py-0.5 text-xs text-muted-foreground">Not added yet</li>' : ""}${items.map((i) => {
        const on = highlight && highlight.has(i.toLowerCase());
        return `<li class="${cx("rounded-full border px-2.5 py-0.5 text-xs", on ? "border-brass/60 bg-accent text-accent-foreground" : "bg-secondary/60 text-secondary-foreground")}">${esc(i)}</li>`;
      }).join("")}</ul></div>`;
    return `<article aria-label="${esc(label)}: ${esc(p.name)}" class="flex w-full flex-col overflow-hidden rounded-2xl border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(60,40,10,0.18)]">
      <div class="relative aspect-[4/3] w-full bg-muted">${p.photo ? `<img src="${esc(p.photo)}" alt="Portrait of ${esc(p.name)}" class="size-full object-cover" data-fallback="Photo unavailable">` : `<div class="flex size-full items-center justify-center text-xs text-muted-foreground">No photo</div>`}
        <span class="absolute left-3 top-3 rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-foreground backdrop-blur">${esc(label)}</span></div>
      <div class="flex flex-col gap-4 p-5">
        <header><h3 class="font-serif text-3xl leading-tight">${esc(p.name || "Your name")}</h3><p class="text-sm text-muted-foreground">${esc(sub || "Current role")}</p>${p.industry ? `<p class="text-sm text-muted-foreground">${esc(p.industry)}</p>` : ""}
          <p class="mt-2 text-sm leading-relaxed text-pretty">${p.experienceYears ? `<span class="font-medium text-foreground">${esc(p.experienceYears)} yrs · </span>` : ""}${esc(p.experience || "Your experience in a sentence")}</p></header>
        ${MINDSETS.onCard(p, ACCOUNT.username)}
        ${list("Key skills", "puzzle", p.skills)}${list("Values", "heart", p.values)}${list("Working style", "compass", p.workingStyle)}${list("Personality", "smile", p.personality)}
      </div></article>`;
  }

  /* ---------- Layout ---------- */
  function header() {
    return `<header class="csg-header"><div class="k-header-inner">
      <div class="flex items-center gap-3">${CSG_MARK}<span class="font-serif text-2xl tracking-tight">Katalyzr</span><span class="text-xs text-muted-foreground">by Culminate Strategy Group</span></div>
      <div class="flex items-center gap-4">
        ${state.view !== "home" && !state.optedOut ? `<button type="button" data-action="view" data-view="home" class="k-header-home">${icon("house", "size-4")}Home</button>` : ""}
        <span class="flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">${icon("lock", "size-3")}Private invitation · ${esc(ACCOUNT.code || "")}</span>
        ${ACC ? `<button type="button" data-action="sign-out" class="k-signout" title="Signed in as ${esc(ACCOUNT.username)}">${icon("log-out", "size-3.5")}Sign out</button>` : ""}
      </div>
    </div></header>`;
  }
  // Home button at the bottom of every sub-page (not shown on the homepage itself)
  function homeTile() {
    return `<div class="k-home-row"><button type="button" data-action="view" data-view="home" class="k-home k-home-compact">${icon("house")}<span>Home</span></button></div>`;
  }
  function subHeading(ic, eyebrow, title, lede) {
    return `<div class="k-subhead"><p class="k-eyebrow">${icon(ic)}${esc(eyebrow)}</p><h1 class="k-h1">${title}</h1>${lede ? `<p class="k-lede">${lede}</p>` : ""}</div>`;
  }

  /* ---------- Pages ---------- */
  function homePage() {
    const other = them(), current = JOURNEY.find((s) => s.current), stepNo = JOURNEY.indexOf(current) + 1, free = SCHED.count(state.schedule);
    const tile = (view, ic, title, sub, meta, badge) => `<button type="button" class="k-tile" data-action="view" data-view="${view}">
      <div class="k-tile-top"><span class="k-icon-tile">${icon(ic)}</span>${badge ? `<span class="k-badge">${badge}</span>` : ""}</div>
      <div><p class="k-tile-title">${title}</p><p class="k-tile-sub">${sub}</p></div>
      <p class="k-tile-meta">${meta}${icon("arrow-right", "k-tile-arrow size-4")}</p></button>`;
    return `<div class="k-greeting"><p class="k-eyebrow" style="justify-content:center">${icon("sparkles")}${INTRODUCED ? "You’ve been introduced" : "Your introduction is in progress"}</p>
        <h1>Welcome back${first(me().name) ? ", " + esc(first(me().name)) : ""}.</h1></div>
      <div class="k-tiles">
        ${tile("matches", "heart", "Your Matches", `Your current candidate is ${esc(other.name)}${other.company ? `, ${esc(other.company)}` : ""}.`, "See why you were matched", state.settings.keepHistory ? `1 current · ${PAST_MATCHES.length} past` : "1 current")}
        ${tile("roles", "briefcase", "Roles Needed", "Hiring for something new, or has the role changed? Send it to Culminate so Karrie can find the right match.", "Update your role", state.roles.onFile.source === "you" ? `Sent ${esc(state.roles.onFile.sentAt)}` : "On file")}
        ${tile("profile", "profile-card", "Your Profile", "The card your candidate sees first: how you lead and work, not a job posting.", "View your card", "Complete")}
        ${tile("settings", "settings", "Settings", "Notifications, what Katalyzr keeps, and opting out.", "Manage settings", "")}
        <button type="button" id="open-schedule" class="k-tile k-tile-wide" data-action="modal" data-modal="schedule">
          <span class="k-icon-tile">${icon("calendar-check")}</span>
          <div class="k-tile-body"><p class="k-tile-title">Schedule</p><p class="k-tile-sub">Change the days and times you’re free to meet, whenever you need to.</p></div>
          <span class="k-badge">${free ? `${free} time${free === 1 ? "" : "s"} set` : "No times set"}</span>${icon("arrow-right", "k-tile-arrow size-4")}</button>
      </div>
      ${ACCOUNT && ACCOUNT.dev ? `<a href="../hiring-manager/?restart=1" class="k-dev-link">${icon("rotate-ccw")}<span><strong>Back to start</strong><small>Dev login only · replays the hiring manager side from the invitation</small></span>${icon("arrow-right", "k-tile-arrow")}</a>` : ""}`;
  }

  function matchesPage() {
    const [current, ...past] = allMatches();
    const detail = (m) => {
      const o = overlap(m.person), hl = new Set([...o.skills, ...o.values, ...o.style].map((x) => x.toLowerCase()));
      const why = (title, ic, items) => `<div class="k-panel"><p class="k-panel-title">${icon(ic)}${title} · ${items.length}</p>${items.length ? chips(items) : '<p class="text-sm text-muted-foreground">Complementary rather than shared</p>'}</div>`;
      return `<div class="k-two">
        <div>${profileCard(m.person, m.isCurrent ? "Your candidate" : "Past candidate", hl)}</div>
        <div>
          <div class="k-panel">${fitRing(fitScore(m.person))}</div>
          ${m.outcome ? `<div class="k-panel"><p class="k-panel-title">${icon("history")}How it ended</p><p class="text-base leading-relaxed">${esc(m.outcome)}</p></div>` : ""}
          ${m.isCurrent ? `<div class="k-panel"><p class="k-panel-title">${icon("sparkles")}Why you were matched</p><p class="text-base leading-relaxed">You and ${esc(first(m.person.name))} both run on candor and ownership, prefer written decisions over meetings, and stay calm when things get chaotic. That’s the mindset CSG looks for in a match.</p></div>` : ""}
          ${why("Overlapping skills", "puzzle", o.skills)}${why("Matching values", "heart", o.values)}${why("Working style & personality", "smile", o.style)}
        </div>
      </div>`;
    };
    return `${subHeading("heart", "Your matches", "Your Matches", "Every candidate is chosen by hand by Culminate Strategy Group. There’s no stack of résumés: you meet one candidate at a time. Click a match to see their card.")}
      <p class="k-list-title">Current candidate</p>
      <div class="k-list">${matchRow("matches", current, detail(current))}</div>
      <p class="k-list-title">Past candidates${state.settings.keepHistory ? ` · ${past.length}` : ""}</p>
      ${state.settings.keepHistory
        ? (past.length ? `<div class="k-list">${past.map((m) => matchRow("matches", m, detail(m))).join("")}</div>` : `<div class="k-empty">${icon("history", "size-6")}<p>No past candidates yet. When an introduction ends, it’ll be kept here.</p></div>`)
        : `<div class="k-empty">${icon("lock", "size-6")}<p>Katalyzr only keeps past candidates if you opt in.</p><button type="button" class="k-link" data-action="view" data-view="settings">Turn on match history in Settings</button></div>`}
      ${homeTile()}`;
  }

  // Short "where things stand" line for the current match (shown in Your Matches)
  function nextStatus() {
    if (INTRODUCED) return `You’ve been introduced to ${first(them().name)}`;
    const next = JOURNEY.find((s) => s.current) || JOURNEY.find((s) => !s.done);
    return next ? `Next: ${next.title.replace("Conversation with", "your conversation with")} · ${next.note.replace(/^Scheduled · /, "")}` : "";
  }

  // Roles Needed: the role on file with Culminate, and a form to send them a new or changed role.
  // CSG's team updates the hiring manager's profile from it, and Karrie uses it to find matches.
  function roleSummary(r, label) {
    const row = (title, value) => `<div><p class="k-panel-title" style="margin-bottom:0.35rem">${title}</p><p class="text-base leading-relaxed">${value || '<span class="text-muted-foreground">Not added</span>'}</p></div>`;
    return `<div class="k-panel k-role-card">
      <p class="k-eyebrow">${icon("briefcase")}${esc(label)}</p>
      <p class="k-row-name" style="font-size:1.6rem">${esc(r.title || "Untitled role")}</p>
      <p class="k-row-sub">${esc([r.team, r.arrangement].filter(Boolean).join(" · "))}</p>
      <div class="k-role-rows">
        ${row("Must-have skills", r.mustHaves.length ? chips(r.mustHaves) : "")}
        ${row("When you need someone", esc(r.timing))}
        ${r.notes ? row("Notes for Karrie", esc(r.notes)) : ""}
      </div>
      <p class="k-row-when" style="margin-top:1rem">${r.source === "you" ? `${icon("send", "size-3.5")} Sent to Culminate ${esc(r.sentAt)}` : `${icon("headphones", "size-3.5")} From your ${PODCAST} conversation with Karrie`}</p>
    </div>`;
  }
  function rolesPage() {
    const R = state.roles, d = R.draft, list = roleChecklist(d), ready = list.every((c) => c.done), changed = !sameRole(d, R.onFile);
    const err = (bad) => R.errors && bad;
    const field = (label, id, input, hint) => `<div class="flex flex-col gap-1.5"><label for="${id}" class="text-sm font-medium">${esc(label)}${hint ? ` <span class="font-normal text-muted-foreground">${esc(hint)}</span>` : ""}</label>${input}</div>`;
    const skills = [...TECH_SKILLS, ...PERSONAL_SKILLS], full = d.mustHaves.length >= 4;
    return `${subHeading("briefcase", "Roles needed", "Roles Needed", "Hiring for something new, or has the role changed? Send it to Culminate Strategy Group. They’ll update your profile, and Karrie will use it to find your next match.")}
      ${R.sentNote ? `<div class="k-saved" role="status">${icon("circle-check")}Sent to Culminate. They’ll update your profile, and Karrie will use it for your next match.</div>` : ""}
      <div class="k-two">
        <div class="k-sticky">
          ${roleSummary(R.onFile, "On file with Culminate")}
          ${R.history.length ? `<p class="k-list-title">Earlier versions · ${R.history.length}</p>${R.history.map((h) => `<div class="k-panel k-role-old"><p class="font-medium">${esc(h.title || "Untitled role")}</p><p class="k-row-sub">${esc([h.team, h.arrangement, h.timing].filter(Boolean).join(" · "))}</p><p class="k-row-when">${h.source === "you" ? `Sent ${esc(h.sentAt)}` : "From your episode"}</p></div>`).join("")}` : ""}
        </div>
        <form id="role-form" class="k-panel flex flex-col gap-6" novalidate>
          <div><p class="k-panel-title">${icon("pencil")}Tell Culminate what you need</p>
            <p class="text-base leading-relaxed text-muted-foreground">Start from the role on file and change what’s different, or describe a new one.</p></div>
          <div class="grid grid-cols-2 gap-4">
            ${field("Role title", "r-title", `<input id="r-title" data-role-field="title" class="${cx(INPUT, err(!d.title.trim()) && INVALID)}" value="${esc(d.title)}" placeholder="e.g. Director of Operations">`)}
            ${field("Team", "r-team", `<input id="r-team" data-role-field="team" class="${cx(INPUT, err(!d.team.trim()) && INVALID)}" value="${esc(d.team)}" placeholder="e.g. Operations · 12 people">`)}
          </div>
          <fieldset class="${cx(err(!d.arrangement) && "rounded-lg outline-2 outline-offset-4 outline-red-500")}"><legend class="mb-2 text-sm font-medium">How you’ll work together</legend>
            <div class="flex flex-wrap gap-2">${ARRANGEMENTS.map((o) => { const on = d.arrangement === o; return `<button type="button" data-action="role-arr" data-value="${o}" aria-pressed="${on}" class="${cx("flex items-center gap-1 rounded-full border px-3 py-1 text-sm transition-colors", on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-foreground/30 hover:bg-secondary")}">${on ? icon("check", "size-3.5") : ""}${o}</button>`; }).join("")}</div></fieldset>
          <fieldset class="${cx(err(d.mustHaves.length < 2) && "rounded-lg outline-2 outline-offset-4 outline-red-500")}">
            <div class="mb-2 flex items-baseline justify-between"><legend class="text-sm font-medium">Must-have skills</legend><span class="text-xs text-muted-foreground">${d.mustHaves.length}/4 · pick 2–4</span></div>
            <div class="flex flex-wrap gap-2">${skills.map((o) => { const on = d.mustHaves.includes(o); return `<button type="button" data-action="role-skill" data-value="${esc(o)}" aria-pressed="${on}"${!on && full ? " disabled" : ""} class="${cx("flex items-center gap-1 rounded-full border px-3 py-1 text-sm transition-colors disabled:opacity-40", on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-foreground/30 hover:bg-secondary")}">${on ? icon("check", "size-3.5") : ""}${esc(o)}</button>`; }).join("")}</div></fieldset>
          ${field("When do you need someone?", "r-timing", `<select id="r-timing" class="${cx(INPUT, err(!d.timing) && INVALID)}"><option value="">Choose one</option>${TIMINGS.map((t) => `<option${d.timing === t ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`)}
          ${field("Anything else Karrie should know?", "r-notes", `<textarea id="r-notes" data-role-field="notes" rows="3" maxlength="400" class="${cx(INPUT, "resize-none")}" placeholder="e.g. We’re opening a second factory, so this person will also hire two plant leads.">${esc(d.notes)}</textarea>`, "(optional)")}
          <div class="flex items-center justify-between border-t pt-6">
            <p class="text-sm ${R.errors && !ready ? "" : "text-muted-foreground"}"${R.errors && !ready ? ' role="alert" style="color:var(--csg-coral-deep)"' : ""}>${R.errors && !ready ? "Fill in the highlighted parts to send." : changed ? "Culminate’s team reviews every change before it goes on your profile." : "Change anything above, then send it to Culminate."}</p>
            <div class="flex items-center gap-3">
              ${changed ? `<button type="button" class="k-btn k-btn-outline" data-action="role-reset">Undo changes</button>` : ""}
              <button type="submit" class="k-btn k-btn-coral"${changed ? "" : " disabled"}>${icon("send")}Send to Culminate</button>
            </div>
          </div>
        </form>
      </div>
      ${homeTile()}`;
  }

  function profilePage() {
    if (state.edit) return editProfilePage();
    const list = checklist(state.card), done = list.filter((c) => c.done).length;
    return `${subHeading("profile-card", "Your profile", "Your Profile", `This is the card ${esc(first(them().name))} sees first. It describes how you lead and work, not a job posting.`)}
      ${state.savedNote ? `<div class="k-saved" role="status">${icon("circle-check")}Your card is saved. ${esc(first(them().name))} will see the updated version.</div>` : ""}
      <div class="k-two">
        <div>${profileCard(me(), "You")}</div>
        <div>
          <div class="k-panel"><p class="k-panel-title">${icon("profile-card")}Keep it current</p>
            <p class="text-base leading-relaxed">Team changed, or found a better way to describe how you lead? Update your card any time.</p>
            <button type="button" class="k-btn k-btn-coral mt-4" data-action="edit-start">${icon("pencil")}Edit your card</button></div>
          <div class="k-panel"><p class="k-panel-title">${icon("brain")}How you think</p>${MINDSETS.panel(ACCOUNT.username)}</div>
          <div class="k-panel"><p class="k-panel-title">${icon("circle-check")}${done === list.length ? "Card complete" : `${done} of ${list.length} complete`}</p>
            <p class="text-base leading-relaxed">${done === list.length ? "All 7 sections are filled in: photo, name and role, experience, key skills, values, working style and personality." : "Some sections still need filling in."}</p></div>
          <div class="k-panel"><p class="k-panel-title">${icon("lock")}Who can see it</p>
            <p class="text-base leading-relaxed">Only the candidate you’re introduced to and Culminate Strategy Group. Katalyzr isn’t public, and nobody can browse cards.</p></div>
          <div class="k-panel"><p class="k-panel-title">${icon("history")}Next time</p><p class="text-base leading-relaxed">${state.settings.keepCard ? "Your card is saved, so your next candidate can be introduced without you building it again." : "Your card won’t be kept after this introduction. You can change that in Settings."}</p></div>
        </div>
      </div>
      ${homeTile()}`;
  }

  // Edit mode: same fields and limits as "Build your card", with a live preview on the left
  const INPUT = "w-full rounded-lg border bg-card px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-3 focus:ring-primary/15";
  const INVALID = "border-red-500 ring-2 ring-red-500";
  function chipGroups(d) {
    const custom = d.customPersonalSkills || [];
    const isPersonal = (s) => PERSONAL_SKILLS.includes(s) || custom.includes(s);
    const personal = d.skills.filter(isPersonal), tech = d.skills.filter((s) => !isPersonal(s));
    return {
      tech: { label: "Professional skills", hint: "up to 3", options: TECH_SKILLS, selected: tech, max: 3, invalid: d.skills.length < 2, set: (v) => { d.skills = [...v, ...personal]; } },
      personal: { label: "Personal skills", hint: "up to 3", options: PERSONAL_SKILLS, selected: personal, max: 3, invalid: d.skills.length < 2, set: (v) => { d.skills = [...tech, ...v]; d.customPersonalSkills = v.filter((s) => !PERSONAL_SKILLS.includes(s)); } },
      values: { label: "Values", hint: "pick at least 2", options: VALUES, selected: d.values, max: 4, invalid: d.values.length < 2, set: (v) => { d.values = v; } },
      workingStyle: { label: "Working style", hint: "up to 3", options: WORKING_STYLES, selected: d.workingStyle, max: 3, invalid: d.workingStyle.length === 0, set: (v) => { d.workingStyle = v; } },
      personality: { label: "Personality", hint: "pick 3–4", options: PERSONALITIES, selected: d.personality, max: 4, invalid: d.personality.length < 3, set: (v) => { d.personality = v; } },
    };
  }
  function chipPicker(key, g) {
    const full = g.selected.length >= g.max, all = [...g.options, ...g.selected.filter((s) => !g.options.includes(s))], draft = state.chipDrafts[key] || "";
    return `<fieldset class="${cx(state.editErrors && g.invalid && "rounded-lg outline-2 outline-offset-4 outline-red-500")}">
      <div class="mb-2 flex items-baseline justify-between"><legend class="text-sm font-medium">${esc(g.label)}</legend><span class="text-xs text-muted-foreground">${g.selected.length}/${g.max} · ${esc(g.hint)}</span></div>
      <div class="flex flex-wrap gap-2">
        ${all.map((o) => { const on = g.selected.includes(o); return `<button type="button" data-action="chip" data-key="${key}" data-value="${esc(o)}" aria-pressed="${on}"${!on && full ? " disabled" : ""} class="${cx("flex items-center gap-1 rounded-full border px-3 py-1 text-sm transition-colors disabled:opacity-40", on ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-foreground/30 hover:bg-secondary")}">${on ? icon("check", "size-3.5") : ""}${esc(o)}</button>`; }).join("")}
        <div class="flex items-center rounded-full border border-dashed bg-card pl-3 pr-1 focus-within:border-primary">
          <label for="chip-${key}" class="sr-only">Add your own ${esc(g.label.toLowerCase())}</label>
          <input id="chip-${key}" data-chip-input="${key}" value="${esc(draft)}"${full ? " disabled" : ""} placeholder="Add your own" class="w-28 bg-transparent py-1 text-sm outline-none placeholder:text-muted-foreground disabled:opacity-40">
          <button type="button" data-action="chip-add" data-key="${key}"${full || !draft.trim() ? " disabled" : ""} class="rounded-full p-1 text-muted-foreground hover:text-foreground disabled:opacity-40">${icon("plus", "size-4")}<span class="sr-only">Add</span></button>
        </div>
      </div></fieldset>`;
  }
  function editProfilePage() {
    const d = state.edit, g = chipGroups(d), list = checklist(d), done = list.filter((c) => c.done).length;
    const err = (bad) => state.editErrors && bad;
    const field = (label, id, input) => `<div class="flex flex-col gap-1.5"><label for="${id}" class="text-sm font-medium">${esc(label)}</label>${input}</div>`;
    const section = (title, ic, body) => `<section class="flex flex-col gap-5"><h2 class="flex items-center gap-3 font-serif text-2xl"><span class="k-icon-tile">${icon(ic)}</span>${esc(title)}</h2>${body}</section>`;
    return `${subHeading("pencil", "Your profile", "Edit your card", "Changes show in the preview as you type. Nothing is shared until you save.")}
      <div class="k-two">
        <div class="k-sticky">${profileCard(d, "You · Live preview", null)}
          <div class="k-panel" style="margin-top:1rem"><p class="k-panel-title">${icon("circle-check")}${done} of ${list.length} complete</p>
            <ul class="k-check">${list.map((c) => `<li class="${c.done ? "is-done" : ""}"><span>${c.done ? icon("check") : ""}</span>${esc(c.label)}</li>`).join("")}</ul></div>
        </div>
        <form id="edit-form" class="k-panel flex flex-col gap-8" novalidate>
          ${section("The basics", "user-round", `
            <div class="${cx("flex items-center gap-4 rounded-lg", err(!d.photo) && "outline-2 outline-offset-4 outline-red-500")}">
              ${d.photo ? avatar(d, "size-16 rounded-full") : `<div class="flex size-16 shrink-0 items-center justify-center rounded-full bg-muted text-xs text-muted-foreground">Photo</div>`}
              <div class="flex flex-wrap gap-2">
                <label for="e-photo" class="k-btn k-btn-outline" style="cursor:pointer">${icon("upload")}Change photo<input id="e-photo" type="file" accept="image/*" class="sr-only"></label>
                <button type="button" class="k-link" data-action="sample-photo">Use sample photo</button>
              </div>
            </div>
            ${state.photoError ? `<p class="text-sm" role="alert" style="color:var(--csg-coral-deep)">${esc(state.photoError)}</p>` : ""}
            <div class="grid grid-cols-2 gap-4">
              ${field("Full name", "e-name", `<input id="e-name" data-field="name" class="${cx(INPUT, err(!d.name.trim()) && INVALID)}" value="${esc(d.name)}" autocomplete="name">`)}
              ${field("Current role", "e-role", `<input id="e-role" data-field="role" class="${cx(INPUT, err(!d.role.trim()) && INVALID)}" value="${esc(d.role)}">`)}
            </div>
            ${field("Industry", "e-industry", `<input id="e-industry" data-field="industry" maxlength="100" class="${INPUT}" value="${esc(d.industry)}">`)}`)}
          ${section("Experience", "briefcase", `
            <div class="k-exp-grid">
              ${field("Years", "e-years", `<input id="e-years" data-field="experienceYears" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" class="${cx(INPUT, err(!String(d.experienceYears).trim()) && INVALID)}" value="${esc(d.experienceYears)}">`)}
              ${field("In one sentence, what are you proudest of in your work?", "e-exp", `<input id="e-exp" data-field="experience" maxlength="140" class="${cx(INPUT, err(!d.experience.trim()) && INVALID)}" value="${esc(d.experience)}">`)}
            </div>
            ${chipPicker("tech", g.tech)}${chipPicker("personal", g.personal)}`)}
          ${section("How you work", "compass", chipPicker("values", g.values) + chipPicker("workingStyle", g.workingStyle) + chipPicker("personality", g.personality))}
          ${section("How you think", "brain", MINDSETS.panel(ACCOUNT.username))}
          <div class="flex items-center justify-between border-t pt-6">
            <p class="text-sm text-muted-foreground">${state.editErrors && done < list.length ? "Fill in the highlighted sections to save." : "You can change this again any time."}</p>
            <div class="flex items-center gap-3">
              <button type="button" class="k-btn k-btn-outline" data-action="edit-cancel">Cancel</button>
              <button type="submit" class="k-btn k-btn-coral">${icon("check")}Save changes</button>
            </div>
          </div>
        </form>
      </div>`;
  }

  function settingsPage() {
    const sw = (key, title, text) => `<div class="k-setting"><div><p>${title}</p><p>${text}</p></div>
      <button type="button" role="switch" class="k-switch" aria-checked="${state.settings[key]}" aria-label="${esc(title)}" data-action="toggle" data-key="${key}"></button></div>`;
    return `${subHeading("settings", "Settings", "Settings", "Choose what Katalyzr keeps and how it reaches you. You can opt out at any time.")}
      <div class="k-panel"><p class="k-panel-title">${icon("bell")}Notifications</p>
        ${sw("email", "Email me about next steps", "Reminders before conversations, and when a candidate’s times or Mindset brief are ready.")}</div>
      <div class="k-panel"><p class="k-panel-title">${icon("lock")}What Katalyzr keeps</p>
        ${sw("keepHistory", "Keep my match history", "Save past candidates in Your Matches. Off unless you opt in.")}
        ${sw("keepCard", "Keep my card for next time", "If this introduction doesn’t work out, your next candidate is introduced with the card you already have.")}</div>
      <div class="k-panel k-danger"><p class="k-panel-title">${icon("log-out")}Opt out</p>
        <div class="k-setting"><div><p>Opt out of Katalyzr</p><p>Stop all introductions and contact. Your details won’t be shared with any candidate.</p></div>
          <button type="button" class="k-btn k-btn-outline" data-action="modal" data-modal="optout">${icon("log-out")}Opt out</button></div></div>
      ${homeTile()}`;
  }

  function optedOutPage() {
    return `<div class="k-greeting" style="max-width:36rem;margin:2rem auto"><span class="k-icon-tile" style="margin:0 auto 1.25rem;width:4rem;height:4rem">${icon("circle-check")}</span>
      <h1>You’ve opted out.</h1>
      <p class="k-lede" style="margin-left:auto;margin-right:auto">We won’t introduce you to any more candidates, and your details won’t be shared with anyone new.</p>
      <div style="margin-top:1.75rem"><button type="button" class="k-btn k-btn-outline" data-action="undo-optout">${icon("rotate-ccw")}Changed your mind? Undo</button></div></div>`;
  }

  // "Schedule": step 2 of the introduction in a pop-up. Every click is saved right away.
  function scheduleModal() {
    const n = SCHED.count(state.schedule), low = n < SCHED.MIN;
    return `<div class="k-modal-backdrop" data-action="close-modal"></div>
      <div class="k-modal k-modal-schedule" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button type="button" class="k-schedule-close" data-action="close-modal" aria-label="Close">${icon("x")}</button>
        <p class="k-eyebrow">${icon("calendar-check")}Schedule</p>
        <h2 id="modal-title" class="k-h1" style="font-size:1.9rem">When are you free to meet?</h2>
        <p class="k-lede">Changes save as you make them. A call you’ve already booked won’t move.</p>
        <div class="k-schedule-grid">${SCHED.summary(state.schedule)}<div>${SCHED.calendar(state.schedule)}</div></div>
        <div class="k-modal-actions k-schedule-actions">
          <p class="text-sm${low ? "" : " text-muted-foreground"}"${low ? ' role="status" style="color:var(--csg-coral-deep)"' : ""}>${low ? `Keep at least ${SCHED.MIN} times open so your candidate has a real choice.` : "Your schedule is saved."}</p>
          <button type="button" class="k-btn k-btn-coral" data-action="close-modal">Done</button></div>
      </div>`;
  }
  function modal() {
    if (state.modal === "schedule") return scheduleModal();
    if (state.modal !== "optout") return "";
    return `<div class="k-modal-backdrop" data-action="close-modal"></div>
      <div class="k-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <p class="k-eyebrow">${icon("log-out")}Opt out</p>
        <h2 id="modal-title" class="k-h1" style="font-size:1.9rem">Opt out of Katalyzr?</h2>
        <p class="k-lede">We’ll stop introducing candidates, end your current introduction, and won’t share your details with anyone new.</p>
        <div class="k-modal-actions"><button type="button" class="k-btn k-btn-outline" data-action="close-modal">Cancel</button><button type="button" class="k-btn k-btn-navy" data-action="confirm-optout">${icon("log-out")}Opt out</button></div>
      </div>`;
  }

  /* ---------- Render ---------- */
  const root = document.getElementById("root");
  const PAGES = { home: homePage, matches: matchesPage, roles: rolesPage, profile: profilePage, settings: settingsPage };
  function render() {
    const active = document.activeElement, focusId = active && active.id;
    let s1 = null, s2 = null;
    try { s1 = active.selectionStart; s2 = active.selectionEnd; } catch (e) { /* not a text field */ }
    try {
      const body = state.optedOut ? optedOutPage() : (PAGES[state.view] || homePage)();
      root.innerHTML = `<div class="k-page">${header()}<main class="k-main">${body}</main></div>${modal()}`;
    } catch (err) {
      console.error("Katalyzr: this page couldn’t be drawn", err);
      root.innerHTML = errorPage();
    }
    saveView();
    if (focusId) {
      const el = document.getElementById(focusId);
      if (el && !el.disabled) { el.focus({ preventScroll: true }); try { if (s1 !== null) el.setSelectionRange(s1, s2); } catch (e) { /* number input */ } }
    }
  }

  /* ---------- Error handling ---------- */
  // Whole-page fallback if a page can't be drawn
  function errorPage() {
    let head = "";
    try { head = header(); } catch (e) { /* draw without the header */ }
    return `<div class="k-page">${head}<main class="k-main"><div class="k-greeting" style="max-width:36rem;margin:3rem auto">
      <span class="k-icon-tile" style="margin:0 auto 1.25rem;width:4rem;height:4rem">${icon("circle-help")}</span>
      <h1>Something went wrong.</h1>
      <p class="k-lede" style="margin-left:auto;margin-right:auto">This page didn’t load properly, but your card and settings are saved.</p>
      <div style="margin-top:1.75rem;display:flex;gap:0.75rem;justify-content:center">
        <button type="button" class="k-btn k-btn-coral" data-action="retry">Try again</button>
        <button type="button" class="k-btn k-btn-outline" data-action="view" data-view="home">${icon("house")}Go home</button>
      </div></div></main></div>`;
  }
  // If any image fails to load (missing file, bad link), swap in a placeholder instead of a broken icon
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
  // Read an uploaded photo as a small JPEG data URL so it saves with the card
  function readPhoto(file, done, fail) {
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
          done(c.toDataURL("image/jpeg", 0.85));
        } catch (e) { fail(); }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  function saveView() {
    try {
      writeJSON(VIEW_KEY, { view: state.view, open: state.open, settings: state.settings, optedOut: state.optedOut, edit: state.edit });
    } catch (e) { /* storage unavailable */ }
  }
  function loadView() {
    const d = readJSON(VIEW_KEY);
    if (!d || typeof d !== "object") return;
    // Settings always carry over. Which page you were on only comes back on a refresh (or back/forward);
    // arriving by a link (e.g. "Take me home" from the invite) starts on the homepage.
    let reload = false;
    try { const nav = performance.getEntriesByType("navigation")[0]; reload = !!nav && (nav.type === "reload" || nav.type === "back_forward"); } catch (e) { /* older browser */ }
    try {
      if (d.settings && typeof d.settings === "object") for (const k of Object.keys(state.settings)) if (typeof d.settings[k] === "boolean") state.settings[k] = d.settings[k];
      state.optedOut = d.optedOut === true;
      if (!reload) return;
      if (PAGES[d.view]) state.view = d.view;
      if (d.open && typeof d.open === "object") state.open = { matches: typeof d.open.matches === "string" ? d.open.matches : null };
      if (d.edit && typeof d.edit === "object" && state.view === "profile") state.edit = cleanCard(d.edit);
    } catch (e) { console.warn("Katalyzr: couldn't restore the saved page, starting at home.", e); }
  }

  /* ---------- Events ---------- */
  root.addEventListener("click", (e) => {
    try { handleClick(e); } catch (err) { console.error("Katalyzr: that action failed", err); root.innerHTML = errorPage(); }
  });
  function closeModal() {
    const was = state.modal; state.modal = null; render();
    const b = was === "schedule" && document.getElementById("open-schedule"); if (b) b.focus({ preventScroll: true });
  }
  // Redraw while the Schedule pop-up is open, without jumping back to its top or losing the keyboard focus
  function redrawSchedule() {
    const box = document.querySelector(".k-modal-schedule"), top = box ? box.scrollTop : 0, d = document.activeElement ? { ...document.activeElement.dataset } : {};
    render();
    const now = document.querySelector(".k-modal-schedule"); if (!now) return;
    for (const x of [now, document.querySelector(".k-modal-backdrop")]) x.style.animation = "none"; // it's already open: don't fade in again on every click
    now.scrollTop = top;
    const same = d.action && [...now.querySelectorAll("[data-action]")].find((b) => !b.disabled && Object.keys(d).every((k) => b.dataset[k] === d[k]));
    (same || now.querySelector("[data-action=av-undo]") || now.querySelector("button")).focus({ preventScroll: true });
  }
  function handleClick(e) {
    const el = e.target.closest("[data-action]");
    if (!el || el.disabled) return;
    const d = el.dataset;
    if (state.modal === "schedule" && SCHED.click(el, state.schedule)) { saveSchedule(); return redrawSchedule(); }
    switch (d.action) {
      case "sign-out": saveView(); try { sessionStorage.removeItem(HM_SESSION_KEY); } catch (e) { /* storage unavailable */ } location.href = "../hiring-manager/"; return;
      case "view": state.view = d.view; state.edit = null; state.savedNote = false; state.roles.sentNote = false; state.open = { matches: null }; render(); return window.scrollTo({ top: 0 });
      case "role-arr": { const r = state.roles.draft; r.arrangement = r.arrangement === d.value ? "" : d.value; state.roles.sentNote = false; return render(); }
      case "role-skill": { const r = state.roles.draft; r.mustHaves = r.mustHaves.includes(d.value) ? r.mustHaves.filter((x) => x !== d.value) : r.mustHaves.length < 4 ? [...r.mustHaves, d.value] : r.mustHaves; state.roles.sentNote = false; return render(); }
      case "role-reset": state.roles.draft = cleanRole(state.roles.onFile); state.roles.errors = false; return render();
      case "edit-start": state.edit = cleanCard(JSON.parse(JSON.stringify(state.card))); state.editErrors = false; state.chipDrafts = {}; state.savedNote = false; render(); return window.scrollTo({ top: 0 });
      case "mindset-request": return MINDSETS.openRequest(ACCOUNT.username, render);
      case "edit-cancel": state.edit = null; render(); return window.scrollTo({ top: 0 });
      case "sample-photo": state.edit.photo = APPLICANT.photo; state.photoError = ""; return render();
      case "chip": {
        const g = chipGroups(state.edit)[d.key], v = d.value;
        if (g.selected.includes(v)) g.set(g.selected.filter((s) => s !== v)); else if (g.selected.length < g.max) g.set([...g.selected, v]);
        return render();
      }
      case "chip-add": return addChip(d.key);
      case "toggle": state.settings[d.key] = !state.settings[d.key]; return render();
      case "row": state.open[d.page] = state.open[d.page] === d.id ? null : d.id; return render();
      case "modal":
        state.modal = d.modal;
        if (d.modal === "schedule") { state.schedule = loadSchedule(); state.schedule.month = null; state.schedule.date = null; SCHED.clearUndo(); }
        render(); { const b = document.querySelector(".k-modal button"); if (b) b.focus(); } return;
      case "close-modal": return closeModal();
      case "confirm-optout": state.modal = null; state.optedOut = true; return render();
      case "undo-optout": state.optedOut = false; state.view = "home"; return render();
      case "retry": return render();
    }
  }
  function addChip(key) {
    const g = chipGroups(state.edit)[key], v = (state.chipDrafts[key] || "").trim();
    if (!v || g.selected.length >= g.max || g.selected.some((s) => s.toLowerCase() === v.toLowerCase())) return;
    state.chipDrafts[key] = "";
    g.set([...g.selected, v]);
    render();
  }
  root.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.roleField) { state.roles.draft[t.dataset.roleField] = t.value; state.roles.sentNote = false; return render(); }
    if (!state.edit) return;
    if (t.dataset.field === "experienceYears") { const digits = t.value.replace(/\D/g, "").slice(0, 2); if (digits !== t.value) t.value = digits; state.edit.experienceYears = digits; return render(); }
    if (t.dataset.field) { state.edit[t.dataset.field] = t.value; return render(); }
    if (t.dataset.chipInput) { state.chipDrafts[t.dataset.chipInput] = t.value; return render(); }
  });
  root.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "av-weekly") { state.schedule.weekly = t.checked; saveSchedule(); return redrawSchedule(); }
    if (t.id === "r-timing") { state.roles.draft.timing = TIMINGS.includes(t.value) ? t.value : ""; state.roles.sentNote = false; return render(); }
    if (t.id === "e-photo" && t.files && t.files[0]) {
      readPhoto(t.files[0], (url) => { state.edit.photo = url; state.photoError = ""; render(); },
        () => { state.photoError = "That photo couldn’t be read. Try a JPG or PNG image."; render(); });
    }
  });
  root.addEventListener("keydown", (e) => {
    const t = e.target;
    if (t.dataset && t.dataset.chipInput && e.key === "Enter") { e.preventDefault(); addChip(t.dataset.chipInput); }
  });
  root.addEventListener("submit", (e) => {
    if (e.target.id === "role-form") {
      e.preventDefault();
      const R = state.roles;
      if (!roleChecklist(R.draft).every((c) => c.done)) { R.errors = true; return render(); }
      if (sameRole(R.draft, R.onFile)) return;
      R.history = [R.onFile, ...R.history].slice(0, 10);
      R.onFile = { ...cleanRole(R.draft), source: "you", sentAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }) };
      R.draft = cleanRole(R.onFile); R.errors = false; R.sentNote = true;
      saveRoles(); render(); return window.scrollTo({ top: 0 });
    }
    if (e.target.id !== "edit-form") return;
    e.preventDefault();
    if (!checklist(state.edit).every((c) => c.done)) { state.editErrors = true; return render(); }
    state.card = state.edit; state.edit = null; state.savedNote = true; saveCard(state.card);
    render(); window.scrollTo({ top: 0 });
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && state.modal) closeModal(); });

  loadView();
  render();
})();
