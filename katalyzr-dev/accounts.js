/* Katalyzr logins, shared by the applicant side, the hiring manager side and the homepage.
   Each tester gets their own username, password, name and invitation code, and their own saved card
   and progress in the browser. To add a tester, run:  python3 katalyzr/tools/add-tester.py "Full Name"
   and paste the line it prints into ACCOUNTS below.
   Prototype only: passwords are stored as salted SHA-256 hashes so they aren't readable in the repo,
   but a static site can't truly keep logins secret. Don't reuse a real password here. */
(function () {
  "use strict";

  // Progress is kept in this browser's localStorage, separately for each login: it survives a refresh, a closed
  // tab and a new tab, until that tester signs out and restarts. Each tester gets a fresh start by using their own login.
  const STORE = (() => { try { const t = "katalyzr-test"; localStorage.setItem(t, "1"); localStorage.removeItem(t); return localStorage; } catch (e) { return sessionStorage; } })();

  const ACCOUNTS = [
    // The original demo applicant. demo: true keeps Jordan's sample card, photo and sample LinkedIn profile.
    { username: "jordan.ellis", name: "Jordan Ellis", code: "KTZ-0417", demo: true, salt: "1d9702723b18bc32", hash: "97d49adf08dc93b5cbdcfa6ebd728c7a0a68132867338205997208d1248e3fff" },
    { username: "fianna.sullivan", name: "Fianna Sullivan", code: "KTZ-0418", salt: "54d08a0388c34ca8", hash: "20a789a2c728c9d9b30f00f9445276c8d90783932e43cc48d6604144470643d2" },
    // HW7 testers: anonymous, no names. tester: true hides the prototype shortcuts (fill buttons, step menu). Two logins each (the second is a fresh start if they opt out in Task 1).
    { username: "guest.101", tester: true, name: "", code: "KTZ-0501", salt: "1999d5249c974fc4", hash: "f9bcd839ceba14f8a98b6427672d3a199d473a55765ce514e24c4e6afbddfbeb" },
    { username: "guest.102", tester: true, name: "", code: "KTZ-0502", salt: "848727b8d52e403e", hash: "1106ba77147c88116e76b193702be1bce7cbad33e2baf6cdba647840ef18a55e" },
    { username: "guest.201", tester: true, name: "", code: "KTZ-0503", salt: "3747962ca40fbec3", hash: "035014e5b91dce1c8fb67fe05590370b4e964b16b9233ee948b238c40318c457" },
    { username: "guest.202", tester: true, name: "", code: "KTZ-0504", salt: "b8ae0c71db2d0304", hash: "2a271fa5c2a39f5a47bfe75e75a97228744d2081d4b8a42bf206baf4ea35ef61" },
    { username: "guest.301", tester: true, name: "", code: "KTZ-0505", salt: "b6ca79b071a25b91", hash: "8ad7f0d0e91951703f6685afda11b74b6d762362fdf7dd4a46f43c108b3c3ebb" },
    { username: "guest.302", tester: true, name: "", code: "KTZ-0506", salt: "08eb38031f96bb4d", hash: "383a42608124b3edba5ffb2f5f70a6927ace5394e90304671ff6e448887c1e39" },
    { username: "guest.401", tester: true, name: "", code: "KTZ-0507", salt: "600e27d6d00e05df", hash: "d89636805467d3f92d9ddfefa4db4e252fa018f2e062a5199847bf826e0937bc" },
    { username: "guest.402", tester: true, name: "", code: "KTZ-0508", salt: "264843e635c5c915", hash: "18a3cf0141684e957e83957fbda24bb087ea0c916a2c074b2faa44a385558eb3" },
    // Hiring managers (role: "manager"). Signing in with one opens the hiring manager side.
    { username: "elena.vasquez", name: "Elena Vasquez", code: "KTZ-0420", role: "manager", salt: "fc3eaba048a41090", hash: "715943a13a5b336fa9151fd67a210e54a37b3458d8b69c67216ec234ccc1cc05" },
    // Fianna's front-end working logins (Dec 2026). Passwords are kept outside the repo.
    { username: "dev.applicant", name: "Sam Taylor", code: "KTZ-0601", salt: "23d83add2ea529a3", hash: "0109bc4ad1c358b1bfc13d908504d23f42e56d002e931a7e01169864af6a59ae" },
    { username: "dev.manager", name: "Elena Vasquez", code: "KTZ-0602", role: "manager", salt: "6c9c40cbf39a585f", hash: "03206cc335597975bba60312d398bfdf524782c10d16ae92807ae3d7b0e5cfc7" },
    // Dev logins (dev: true): a "Dev · jump to" page menu, sample shortcuts, sample data filled in when jumping ahead,
    // and calls that open as soon as they're booked. For checking pages quickly; nobody else sees these tools.
    { username: "dev", name: "Jordan Ellis", code: "KTZ-DEV", demo: true, dev: true, salt: "3096689a3d4235b6", hash: "24cb57ee1892f4e77a536491be1a344dce204cdc62db6b343d40e086a7169887" },
    { username: "dev.hm", name: "Elena Vasquez", code: "KTZ-DEV-HM", role: "manager", dev: true, salt: "bfc3d1fce74546a4", hash: "a5db1c4ddda8471f953818b6f7cf664d905d516651a66cebfa1c38e7dbe2ca5b" },
    // "Try it as a guest" on the sign-in page (HW8: the app link has to work with no login). No password, so it
    // can't be used from the sign-in form; the step menu and sample shortcuts stay on so visitors can look around.
    { username: "guest", guest: true, name: "", code: "KTZ-GUEST" },
  ];
  const DEMO = "jordan.ellis";
  const SESSION_KEY = "katalyzr-session-v1";
  // Who is signed in lives in sessionStorage: it survives a refresh, but closing the tab or browser signs out,
  // so the site always reopens on the sign-in screen. Progress (STORE) stays saved for each login.
  const SIGNIN = (() => { try { sessionStorage.setItem("katalyzr-test", "1"); sessionStorage.removeItem("katalyzr-test"); return sessionStorage; } catch (e) { return STORE; } })();
  try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* clears sign-ins saved by the earlier version */ }

  const norm = (u) => String(u || "").trim().toLowerCase();
  function find(username) { return ACCOUNTS.find((a) => a.username === norm(username)) || null; }

  async function sha256(text) {
    const bytes = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Resolves to the account if the username and password match, otherwise null
  async function check(username, password) {
    const a = find(username);
    if (!a || !password || !a.hash) return null;
    return (await sha256(a.salt + ":" + password)) === a.hash ? a : null;
  }

  // Who is signed in on this browser (shared by the prototype and the homepage)
  function session() {
    try { const s = JSON.parse(SIGNIN.getItem(SESSION_KEY)); return s ? find(s.username) : null; } catch (e) { return null; }
  }
  function signIn(username) { try { SIGNIN.setItem(SESSION_KEY, JSON.stringify({ username: norm(username), at: Date.now() })); } catch (e) { /* storage unavailable */ } }
  function signOut() { try { SIGNIN.removeItem(SESSION_KEY); } catch (e) { /* storage unavailable */ } }

  // Every saved thing is kept per person, so testers sharing a computer don't see each other's cards
  const key = (base, username) => base + ":" + norm(username);
  const CARD_KEY = "katalyzr-card-v1"; // the applicant's card, shared by the prototype and the homepage
  function readCard(username) {
    try { const d = JSON.parse(STORE.getItem(key(CARD_KEY, username))); return d && typeof d === "object" && d.card ? d.card : null; } catch (e) { return null; }
  }
  function writeCard(username, card) {
    const save = (c) => STORE.setItem(key(CARD_KEY, username), JSON.stringify({ card: c, savedAt: Date.now() }));
    try { save(card); return true; }
    catch (e) { try { save({ ...card, photo: null }); } catch (e2) { /* storage unavailable */ } return false; } // too big: drop the uploaded photo
  }
  function clearCard(username) { try { STORE.removeItem(key(CARD_KEY, username)); } catch (e) { /* storage unavailable */ } }

  // A simple initials portrait, used when a tester skips ahead without uploading a photo
  function initialsPhoto(name) {
    const ini = String(name || "?").trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><rect width="400" height="300" fill="#221f3b"/><circle cx="200" cy="150" r="92" fill="#f4687b"/><text x="200" y="150" dy=".35em" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-size="78" font-weight="600" fill="#fff">${ini.replace(/[<>&"]/g, "")}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  window.KatalyzrAccounts = { ACCOUNTS, DEMO, find, check, session, signIn, signOut, key, STORE, readCard, writeCard, clearCard, initialsPhoto };
})();
