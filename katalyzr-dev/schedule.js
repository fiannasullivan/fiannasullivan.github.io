/* Katalyzr: the hiring manager's schedule. Shared by step 2 of the introduction (hiring-manager/) and the
   "Schedule" pop-up on their homepage (hiring-manager-home/), so both always work the same way.

   What gets saved (all dates are "YYYY-MM-DD", times are 1-hour blocks in Central Time):
     times:  { "2027-01-05": ["9:00 AM"] }           times picked for one day only
     repeat: { "1": { "9:00 AM": "2027-01-04" } }    weekday (0 = Sunday) → time → the day it starts. No end date.
     skip:   { "2027-01-11": ["9:00 AM"] }           repeating times turned off on just that day
     month, date, weekly: the month and day being looked at, and whether "Repeat weekly" is checked */
(() => {
  const TIMES = ["8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"];
  const MIN = 3; // at least this many times, so the candidate has a real choice
  const WEEKS = 4; // how far ahead a day can be picked. Repeating times carry on past this.
  const SAMPLE_TIMES = ["10:00 AM", "11:00 AM", "2:00 PM", "3:00 PM"]; // dev "Fill with sample"

  /* ---------- Dates ---------- */
  const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const fromYmd = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const okDate = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
  const weekday = (ds) => String(fromYmd(ds).getDay());
  const dayName = (wd) => ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][wd];
  const prettyDay = (s) => fromYmd(s).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const shortDay = (s) => fromYmd(s).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const today = () => ymd(new Date());
  function range() { // the days that can be picked: tomorrow, for 4 weeks
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() + 1);
    const end = new Date(start); end.setDate(end.getDate() + WEEKS * 7 - 1);
    return { start, end };
  }
  function days() { const { start, end } = range(), out = []; for (const d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) out.push(ymd(d)); return out; }
  const isWeekday = (ds) => !["0", "6"].includes(weekday(ds));
  function dayOpen(ds) { const d = fromYmd(ds), { start, end } = range(); return d >= start && d <= end && isWeekday(ds); }
  const firstMonth = () => { const d = fromYmd(days().find(isWeekday)); return new Date(d.getFullYear(), d.getMonth(), 1); };
  const monthShown = (a) => { const open = firstMonth(), m = a.month ? fromYmd(a.month) : open; return m > open ? m : open; };

  /* ---------- The schedule ---------- */
  const fresh = () => ({ month: null, date: null, times: {}, repeat: {}, skip: {}, weekly: false });
  const inOrder = (list) => TIMES.filter((t) => list.includes(t));
  // Turns anything saved (older saves, bad data, days that have passed) into a schedule the page can safely use
  function clean(raw) {
    const out = fresh();
    if (!raw || typeof raw !== "object") return out;
    for (const key of ["times", "skip"]) for (const [d, t] of Object.entries(raw[key] && typeof raw[key] === "object" ? raw[key] : {})) {
      const list = inOrder(Array.isArray(t) ? t : []);
      if (okDate(d) && d > today() && list.length) out[key][d] = list;
    }
    for (const [wd, set] of Object.entries(raw.repeat && typeof raw.repeat === "object" ? raw.repeat : {})) {
      if (!/^[1-5]$/.test(wd) || !set || typeof set !== "object") continue;
      const kept = Object.fromEntries(TIMES.filter((t) => okDate(set[t])).map((t) => [t, set[t]]));
      if (Object.keys(kept).length) out.repeat[wd] = kept;
    }
    if (okDate(raw.month)) out.month = raw.month;
    if (okDate(raw.date) && dayOpen(raw.date)) out.date = raw.date;
    out.weekly = raw.weekly === true;
    return out;
  }
  const repeats = (a, ds, t) => { const from = (a.repeat[weekday(ds)] || {})[t]; return !!from && from <= ds; };
  // Every time that's free on a day: picked for that day, or repeating (unless turned off for that day)
  const timesOn = (a, ds) => TIMES.filter((t) => (a.times[ds] || []).includes(t) || (repeats(a, ds, t) && !(a.skip[ds] || []).includes(t)));
  const count = (a) => days().reduce((n, ds) => n + timesOn(a, ds).length, 0); // free times in the next 4 weeks

  /* ---------- Changes ---------- */
  const put = (map, ds, list) => { if (list.length) map[ds] = inOrder(list); else delete map[ds]; };
  const add = (map, ds, t) => put(map, ds, [...(map[ds] || []), t]);
  const drop = (map, ds, t) => put(map, ds, (map[ds] || []).filter((x) => x !== t));
  const sameWeekday = (map, wd) => Object.keys(map).filter((ds) => weekday(ds) === String(wd));
  function stopRepeating(a, wd, t) {
    const set = a.repeat[wd];
    if (set) { delete set[t]; if (!Object.keys(set).length) delete a.repeat[wd]; }
    sameWeekday(a.skip, wd).forEach((ds) => drop(a.skip, ds, t));
  }
  function toggleTime(a, ds, t) {
    const adding = !timesOn(a, ds).includes(t), wd = weekday(ds), from = (a.repeat[wd] || {})[t];
    if (!a.weekly) { // just this day
      if (adding) { if (repeats(a, ds, t)) drop(a.skip, ds, t); else add(a.times, ds, t); }
      else { drop(a.times, ds, t); if (repeats(a, ds, t)) add(a.skip, ds, t); }
      return;
    }
    if (adding) { // this day and the same weekday every week after, with no end date
      a.repeat[wd] = { ...a.repeat[wd], [t]: from && from < ds ? from : ds };
      for (const map of [a.times, a.skip]) sameWeekday(map, wd).filter((d) => d >= ds).forEach((d) => drop(map, d, t));
      return;
    }
    // Off from this day on. Earlier weeks that were already free stay free, as single days
    const keep = days().filter((d) => d < ds && weekday(d) === wd && timesOn(a, d).includes(t));
    stopRepeating(a, wd, t);
    sameWeekday(a.times, wd).filter((d) => d >= ds).forEach((d) => drop(a.times, d, t));
    keep.forEach((d) => { if (!(a.times[d] || []).includes(t)) add(a.times, d, t); });
  }
  function clearDay(a, ds) {
    const repeating = TIMES.filter((t) => repeats(a, ds, t));
    delete a.times[ds]; put(a.skip, ds, repeating);
  }
  function fillSample(a) { days().filter(isWeekday).slice(0, 3).forEach((ds) => put(a.times, ds, SAMPLE_TIMES)); }

  // Deleting a lot at once can be undone until the next change
  let undo = null; // { text, before }
  function bigDelete(a, text, change) {
    const before = JSON.stringify({ times: a.times, repeat: a.repeat, skip: a.skip });
    change(); undo = { text, before };
  }
  /* Handles a click on anything drawn by view(). Returns true if it was one of ours; the page then saves and redraws. */
  function click(el, a) {
    const d = el.dataset, action = d.action || "";
    if (!action.startsWith("av-")) return false;
    if (!["av-month", "av-day", "av-undo"].includes(action)) undo = null;
    switch (action) {
      case "av-month": { const m = monthShown(a); a.month = ymd(new Date(m.getFullYear(), m.getMonth() + Number(d.dir), 1)); return true; }
      case "av-day": if (dayOpen(d.date)) a.date = d.date; return true;
      case "av-time": if (a.date && dayOpen(a.date)) toggleTime(a, a.date, d.time); return true;
      case "av-clear-day": clearDay(a, d.date); return true;
      case "av-stop-time": bigDelete(a, `Deleted ${d.time} on every ${dayName(d.wd)}.`, () => stopRepeating(a, d.wd, d.time)); return true;
      case "av-delete-weekday": bigDelete(a, `Deleted all ${dayName(d.wd)}s.`, () => {
        delete a.repeat[d.wd];
        for (const map of [a.times, a.skip]) sameWeekday(map, d.wd).forEach((ds) => delete map[ds]);
      }); return true;
      case "av-delete-all": bigDelete(a, "Deleted your whole schedule.", () => { a.times = {}; a.repeat = {}; a.skip = {}; }); return true;
      case "av-undo": if (undo) Object.assign(a, JSON.parse(undo.before)); undo = null; return true;
      case "av-sample": fillSample(a); return true;
    }
    return false;
  }

  /* ---------- Drawing ---------- */
  const ICONS = {
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>',
    left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  };
  const icon = (n, cls = "size-4") => `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${ICONS[n]}</svg>`;
  // "9:00 AM", "10:00 AM" → "9:00 – 11:00 AM" (each block is 1 hour)
  function ranges(times) {
    const out = [];
    for (const i of times.map((t) => TIMES.indexOf(t))) { const last = out[out.length - 1]; if (last && i === last[1] + 1) last[1] = i; else out.push([i, i]); }
    const endOf = (i) => TIMES[i + 1] || "6:00 PM";
    const join = (a, b) => { const [ta, pa] = a.split(" "), [tb, pb] = b.split(" "); return pa === pb ? `${ta} – ${tb} ${pb}` : `${a} – ${b}`; };
    return out.map(([x, y]) => join(TIMES[x], endOf(y)));
  }
  function summary(a) {
    const n = count(a), small = "text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground";
    const weekly = Object.keys(a.repeat).sort().map((wd) => {
      const skipped = sameWeekday(a.skip, wd).filter((ds) => dayOpen(ds)).sort();
      return `<li class="k-every"><div class="flex items-center justify-between gap-3"><p class="text-sm font-medium">${dayName(wd)}s</p>
          <button type="button" class="k-delete" data-action="av-delete-weekday" data-wd="${wd}">${icon("trash", "size-3.5")}Delete all ${dayName(wd)}s</button></div>
        <div class="k-every-times">${TIMES.filter((t) => a.repeat[wd][t]).map((t) => `<span class="k-every-time">${t}<button type="button" data-action="av-stop-time" data-wd="${wd}" data-time="${t}" title="Delete ${t} on every ${dayName(wd)}" aria-label="Delete ${t} on every ${dayName(wd)}">${icon("x", "size-3.5")}</button></span>`).join("")}</div>
        ${skipped.length ? `<p class="mt-2 text-xs text-muted-foreground">Changed on ${skipped.map(shortDay).join("; ")}</p>` : ""}</li>`;
    });
    const single = Object.keys(a.times).sort();
    const any = weekly.length || single.length;
    return `<article aria-label="Your availability" class="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(60,40,10,0.18)]">
      <div><p class="${small}">Your availability</p>
        <h3 class="mt-1 font-serif text-3xl leading-tight">${n ? `${n} time${n === 1 ? "" : "s"}` : '<span class="text-muted-foreground/60">No times yet</span>'}</h3>
        <p class="text-sm text-muted-foreground">${n ? `In the next ${WEEKS} weeks. ` : ""}1-hour blocks, Central Time</p></div>
      ${undo ? `<p class="k-undo" role="status"><span>${undo.text}</span><button type="button" data-action="av-undo">Undo</button></p>` : ""}
      ${weekly.length ? `<div><p class="${small} k-every-title">${icon("repeat", "size-3.5")}Every week</p><ul class="flex flex-col gap-3">${weekly.join("")}</ul></div>` : ""}
      ${single.length ? `<div>${weekly.length ? `<p class="${small} k-every-title">Just these days</p>` : ""}<ul class="flex flex-col gap-3">${single.map((ds) => `<li class="flex items-start justify-between gap-3"><div><p class="text-sm font-medium">${shortDay(ds)}</p><p class="text-sm text-muted-foreground">${ranges(a.times[ds]).join("<br>")}</p></div>
          <button type="button" data-action="av-clear-day" data-date="${ds}" class="rounded-full p-1 text-muted-foreground hover:text-foreground" aria-label="Remove all times on ${prettyDay(ds)}">${icon("x")}</button></li>`).join("")}</ul></div>` : ""}
      ${any ? `<button type="button" class="k-delete k-delete-everything" data-action="av-delete-all">${icon("trash", "size-3.5")}Delete my whole schedule</button>`
        : undo ? "" : '<p class="text-sm italic text-muted-foreground/70">Pick a day on the calendar, then the times you’re free.</p>'}
    </article>`;
  }
  function calendar(a) {
    const first = monthShown(a), y = first.getFullYear(), m = first.getMonth(), last = days().pop();
    const repeating = Object.keys(a.repeat).length > 0;
    const canPrev = first > firstMonth(), canNext = repeating || ymd(new Date(y, m + 1, 1)) <= last; // repeating times: look as far ahead as you like
    const cells = Array.from({ length: first.getDay() }, () => '<span class="k-cal-day is-blank"></span>'); // Sunday-first grid
    for (let n = 1; n <= new Date(y, m + 1, 0).getDate(); n++) {
      const ds = ymd(new Date(y, m, n)), has = timesOn(a, ds).length, sel = a.date === ds;
      const label = `${prettyDay(ds)}${has ? `, ${has} time${has === 1 ? "" : "s"} set` : ""}`;
      if (dayOpen(ds)) cells.push(`<button type="button" class="k-cal-day is-open${has ? " has-times" : ""}${sel ? " is-selected" : ""}" data-action="av-day" data-date="${ds}" aria-pressed="${sel}" aria-label="${label}">${n}</button>`);
      else if (ds > last && has) cells.push(`<span class="k-cal-day is-later" title="${label}. Repeats weekly.">${n}</span>`);
      else cells.push(`<span class="k-cal-day" aria-hidden="true">${n}</span>`);
    }
    const free = a.date ? timesOn(a, a.date) : [], wd = a.date ? dayName(weekday(a.date)) : "";
    const times = !a.date ? `<div class="k-cal-empty">${icon("calendar", "size-6")}<p>Choose a day to set your times.</p></div>`
      : `<div class="mb-3 flex items-center justify-between gap-2"><p class="text-sm font-medium">${prettyDay(a.date)}</p>${free.length ? `<button type="button" data-action="av-clear-day" data-date="${a.date}" class="text-xs text-muted-foreground underline decoration-dotted underline-offset-4 hover:text-foreground">Clear day</button>` : ""}</div>
        <label class="k-weekly mb-3"><input type="checkbox" id="av-weekly"${a.weekly ? " checked" : ""}><span><span class="font-medium">Repeat weekly</span><span class="block text-xs text-muted-foreground">${a.weekly ? `Times you click change every ${wd} from this day on, with no end date. Uncheck it to change just this day.` : `Times you click change just this day. Check it to change every ${wd} from this day on.`}</span></span></label>
        <p class="mb-3 text-xs text-muted-foreground">Click every time you’re free.</p>
        <div class="grid grid-cols-2 gap-2">${TIMES.map((t) => { const on = free.includes(t), rep = on && repeats(a, a.date, t); return `<button type="button" class="k-cal-time${on ? " is-selected" : ""}" data-action="av-time" data-time="${t}" aria-pressed="${on}"${rep ? ` title="Repeats every ${wd}"` : ""}>${on ? icon(rep ? "repeat" : "check", "size-3.5") + " " : ""}${t}</button>`; }).join("")}</div>`;
    return `<div class="k-cal"><div>
        <div class="k-cal-head">
          <button type="button" class="k-cal-nav" data-action="av-month" data-dir="-1"${canPrev ? "" : " disabled"} aria-label="Previous month">${icon("left")}</button>
          <p class="font-serif text-lg">${first.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
          <button type="button" class="k-cal-nav" data-action="av-month" data-dir="1"${canNext ? "" : " disabled"} aria-label="Next month">${icon("right")}</button>
        </div>
        <div class="k-cal-grid">${["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => `<span class="k-cal-dow">${d}</span>`).join("")}${cells.join("")}</div>
        <p class="k-cal-legend"><span><span class="k-cal-key"></span>Can be picked</span><span><span class="k-cal-key has-times"></span>Times set</span>${repeating ? '<span><span class="k-cal-key is-later"></span>Repeats later on</span>' : ""}</p>
      </div>
      <div class="k-cal-times is-schedule">${times}</div></div>`;
  }

  window.KatalyzrSchedule = { TIMES, MIN, WEEKS, fresh, clean, timesOn, count, fillSample, click, summary, calendar, clearUndo: () => { undo = null; } };
})();
