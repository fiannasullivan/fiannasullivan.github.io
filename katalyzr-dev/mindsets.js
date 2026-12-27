/* Katalyzr mindsets, shared by all four pages: the primary and secondary mindset on every card,
   and the "Request a mindset change" button.

   EVERYTHING HERE IS MADE UP. The scores below belong to the fictional people in the sample data.
   This file is public, so never put a real person's scores in it. Real ones belong on the backend.

   Mindsets are locked: they are looked up here and never saved with the card, so editing a card can't change them. */
(function () {
  "use strict";

  const LADDER = ["Opportunity", "Disciplined", "Expert", "Results", "Empathy", "Systematic", "Holistic"];

  // Sample scores, in LADDER order. The highest is the primary mindset and the next highest is the secondary.
  const SAMPLES = {
    jordan: { scores: [5, 7, 9, 14, 8, 11, 3], industry: "Health care" },
    sam: { scores: [4, 6, 13, 11, 7, 8, 2], industry: "Software" },
    elena: { scores: [6, 7, 10, 12, 8, 15, 4], industry: "Robotics" },
    daniel: { scores: [8, 6, 11, 16, 7, 5, 2], industry: "Logistics" },
    sofia: { scores: [3, 6, 10, 13, 12, 7, 5], industry: "Health care" },
    placeholder: { scores: [4, 5, 12, 14, 6, 9, 3], industry: "" }, // everyone else's login, marked "Sample" on the card
  };
  const LOGINS = {
    "jordan.ellis": "jordan", dev: "jordan", "dev.applicant": "sam",
    "elena.vasquez": "elena", "dev.manager": "elena", "dev.hm": "elena",
  };

  const ACC = window.KatalyzrAccounts;
  const STORE = ACC ? ACC.STORE : sessionStorage;
  const keyFor = (username) => LOGINS[username] || "placeholder";
  const requestKey = (username) => "katalyzr-mindset-request-v1:" + username;
  const LOCK = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';

  function pair(key) {
    const s = SAMPLES[key].scores;
    const [primary, secondary] = LADDER.map((name, i) => ({ name, score: s[i] })).sort((a, b) => b.score - a.score);
    return { primary: primary.name, secondary: secondary.name };
  }
  const values = (key) => {
    const m = pair(key);
    return `<dl class="k-mind-pair"><div><dt>Primary mindset</dt><dd>${m.primary}</dd></div><div><dt>Secondary mindset</dt><dd>${m.secondary}</dd></div></dl>`;
  };
  const sampleTag = (key) => (key === "placeholder" ? '<span class="k-mind-tag">Sample</span>' : "");

  // On a card. Sample people carry a mindsetKey; a card without one belongs to whoever is signed in.
  function onCard(person, username) {
    const key = person.mindsetKey || keyFor(username);
    return `<div class="k-mind">${sampleTag(key)}${values(key)}</div>`;
  }
  // In "Your profile" and the card editors: the locked mindsets and the request button (data-action="mindset-request")
  function panel(username) {
    const key = keyFor(username), waiting = hasRequest(username);
    return `<div class="k-mind k-mind-panel">${sampleTag(key)}${values(key)}
      <p class="k-mind-note">${LOCK}<span>${key === "placeholder" ? "These are samples for now. " : ""}You can’t edit these yourself, but people change. If they don’t sound like you anymore, ask us to take another look.</span></p>
      ${waiting ? '<p class="k-mind-waiting" role="status">Change requested. Your mindsets stay the same until Culminate follows up.</p>'
        : '<button type="button" class="k-mind-btn" data-action="mindset-request">Request a mindset change</button>'}</div>`;
  }

  // Prototype: the request stays in this browser. A real build would send it to the backend (POST /card/mindset-request),
  // which hands it to CSG's follow-up: often an AI interview, which isn't built yet, rather than an email.
  function hasRequest(username) { try { return !!STORE.getItem(requestKey(username)); } catch (e) { return false; } }
  function clearRequest(username) { try { STORE.removeItem(requestKey(username)); } catch (e) { /* storage unavailable */ } }
  // Its own <dialog>, outside #root, so a page redraw can't close it or lose what's been typed
  function openRequest(username, done) {
    const box = document.createElement("dialog");
    box.className = "k-mind-dialog";
    box.setAttribute("aria-labelledby", "k-mind-title");
    box.innerHTML = `<form method="dialog">
      <h2 id="k-mind-title" class="font-serif">Request a mindset change</h2>
      <p>Tell us what’s different. Culminate will follow up before anything on your card changes. That may be an interview with an AI, but a person at Culminate always makes the final decision.</p>
      <label for="k-mind-message">What’s changed?</label>
      <textarea id="k-mind-message" rows="4" maxlength="500" required autofocus></textarea>
      <div class="k-mind-actions"><button type="button" class="k-mind-btn is-plain">Cancel</button><button type="submit" class="k-mind-btn">Send request</button></div>
    </form>`;
    const field = box.querySelector("textarea");
    field.addEventListener("input", () => field.setCustomValidity(""));
    box.querySelector(".is-plain").addEventListener("click", () => box.close());
    box.querySelector("form").addEventListener("submit", (e) => {
      const message = field.value.trim();
      if (!message) { e.preventDefault(); field.setCustomValidity("Tell us what’s changed."); field.reportValidity(); return; }
      try { STORE.setItem(requestKey(username), JSON.stringify({ message, at: Date.now() })); } catch (err) { /* storage unavailable */ }
    });
    box.addEventListener("close", () => { box.remove(); done(); });
    document.body.appendChild(box);
    box.showModal();
  }

  window.KatalyzrMindsets = { onCard, panel, openRequest, clearRequest, industryFor: (username) => SAMPLES[keyFor(username)].industry };
})();
