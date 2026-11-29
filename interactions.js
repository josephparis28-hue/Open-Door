"use strict";

// Browser-only behavior; page text and templates live in script.js.

function checkChurchFormText(form) {
  for (const name of ["name", "phone", "message"]) {
    const field = form.elements.namedItem(name);
    if (!field || field.disabled) continue;
    const value = field.value.trim();
    const min = name === "message" ? 5 : 1;
    if ((field.required || value) && value.length < min) {
      field.setCustomValidity(name === "message" ? "Please enter at least five characters." : "Please enter a value, not just spaces.");
      field.reportValidity();
      return false;
    }
  }
  return true;
}

function initializeChurchForms() {
  const topicLabels = Object.fromEntries(SITE_CONTENT.CONTACT_TOPICS.flatMap(group => group.topics.map(t => [t.id,t.label])));
  document.querySelectorAll(".church-form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!form.reportValidity()) {
        return;
      }

      if (!checkChurchFormText(form)) return;
      const data = new FormData(form);
      if (String(data.get("website") || "").trim()) return;
      const type = form.dataset.formType;
      const topic =
        type === "contact"
          ? topicLabels[data.get("topic")] || "General Questions"
          : type === "visit"
            ? "Plan Your Visit"
            : (data.get("topic") && data.get("topic") !== "prayer"
              ? `Prayer Request – ${topicLabels[data.get("topic")] || "General"}`
              : "Prayer Request");
      const config = window.OPEN_DOOR_EMAIL || {};
      const destinations = config.recipients || {};
      const recipient = String(
        destinations[data.get("topic")] ||
          destinations[type] ||
          config.defaultEmail ||
          "",
      ).trim();
      const status = form.querySelector(".form-status");

      status.classList.remove("form-error", "form-success");

      if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
        status.classList.add("form-error");
        status.textContent =
          "The church email address has not been configured yet. Please contact the church through its Facebook page.";
        return;
      }

      const subjectDetail = String(data.get("subject") || "").trim();
      const subject = `[Open Door Church] ${subjectDetail || topic}`;
      const fields = [
        ["Topic", topic],
        ["Name", data.get("name") || "Not provided"],
        ["Email", data.get("email") || "Not provided"],
        ["Phone", data.get("phone") || "Not provided"],
        ["Preferred contact", data.get("method") || "email"],
        ...(type === "visit" || data.get("topic") === "first-visit"
          ? [
              ["Planned visit date", data.get("visitDate") || "Not specified"],
              ["Number of guests", data.get("guests") || "Not specified"],
            ]
          : []),
        ["Message", data.get("message") || ""],
      ];
      const body = fields
        .map(([label, value]) => `${label}: ${value}`)
        .join("\n\n");
      const url = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      status.classList.add("form-success");
      status.textContent =
        type === "visit"
          ? "Your email app should open with a prepared message. Please press Send in your email app; nothing has been sent by this website."
          : "Your email app should open with your message ready to send. Press Send to deliver it.";
      window.location.href = url;
    });
    form.addEventListener("input", event => event.target.setCustomValidity?.(""));
    const fields = form.querySelector(".church-form-fields");
    if (fields) fields.disabled = false;
    const type = form.dataset.formType;
    const select = form.querySelector('select[name="topic"]');
    const params = new URLSearchParams(window.location.search);
    const requested = params.get(type === "prayer" ? "prayerTopic" : "topic");
    if (select && requested && [...select.options].some(option => option.value === requested)) {
      select.value = requested;
    }
    const subject = form.querySelector('input[name="subject"]');
    const category = form.querySelector('[name="category"]');
    const method = form.querySelector('[name="method"]');
    const phone = form.querySelector('[name="phone"]');
    const message = form.querySelector('[name="message"]');
    // Only prefill a blank message when the visitor follows an explicit link.
    const intent = params.get("intent");
    if (message && !message.value.trim()) {
      const requests = {
        baptism: "I would like to request water baptism.",
        "holy-spirit": "I would like prayer to receive the Holy Spirit and be led and guided into all truth.",
        deliverance: "I would like to request prayer and guidance concerning deliverance.",
        pastoral: "I would like to request pastoral guidance.",
        prayer: "I would like to request prayer.",
        "first-visit": "I would like to plan my first visit to Open Door Church."
      };
      const validTopic = requested && select && [...select.options].some(option => option.value === requested);
      if (validTopic) {
        const label = topicLabels[requested];
        if (intent === "question" && label) message.value = `I would like to ask a question about ${label}.`;
        else if (type === "prayer" || intent === "request" || requested === "pastoral" || requested === "first-visit") message.value = requests[requested] || "I would like to request prayer.";
        else if (label) message.value = `I would like to learn more about ${label}.`;
      }
    }
    const extra = form.querySelector('.visit-extra');
    function syncPhone() {
      phone.setCustomValidity("");
      phone.required = method.value === "phone";
      form.querySelector(`label[for="${phone.id}"]`).textContent = phone.required ? "Phone number (required for a call)" : "Phone number (optional)";
    }
    method.addEventListener("change",syncPhone); syncPhone();
    if (category && select && subject) {
      let lastSuggestion = "";
      function updateTopic() {
        const firstVisit = select.value === "first-visit";
        const prayer = select.value === "prayer";
        message.setCustomValidity("");
        message.required = !firstVisit;
        form.querySelector(`label[for="${message.id}"]`).textContent = firstVisit ? "Additional questions (optional)" : "Your question, message or prayer request (required)";
        const name = form.querySelector('[name="name"]');
        name.setCustomValidity("");
        name.required = !prayer;
        form.querySelector(`label[for="${name.id}"]`).textContent = prayer ? "Your name (optional)" : "Your name (required)";
        extra.hidden = !firstVisit;
        extra.querySelectorAll("input").forEach(x=>x.disabled = !firstVisit);
        const suggestion = select.value === "baptism" && params.get("intent") === "request" ? "Request Water Baptism" : (topicLabels[select.value] || "");
        if (!subject.value.trim() || subject.value === lastSuggestion) subject.value = suggestion;
        lastSuggestion = suggestion;
      }
      function filterTopics(preselected = "") {
        select.replaceChildren(new Option("Select a topic", ""));
        const group = category.value === "" ? null : SITE_CONTENT.CONTACT_TOPICS[category.value];
        if (group) group.topics.forEach(t=>select.add(new Option(t.label,t.id)));
        select.value = preselected;
        updateTopic();
      }
      const initial = select.value || "general";
      const idx = SITE_CONTENT.CONTACT_TOPICS.findIndex(g=>g.topics.some(t=>t.id===initial));
      if(idx>=0) category.value=String(idx);
      filterTopics(initial);
      category.addEventListener("change",()=>filterTopics());
      select.addEventListener("change",updateTopic);
    }
    const fallback = form.querySelector(".form-email-fallback");
    if (fallback) fallback.hidden = false;
  });
}

function initSlideshow() {
  clearInterval(slideTimer);
  const root = document.querySelector(".church-slideshow");
  if (!root) return;
  const slides = [...root.querySelectorAll(".church-slide")],
    dots = [...root.querySelectorAll(".slide-dot")];
  let current = 0, playing = true, hovering = false, focused = false;
  const motionBlocked = () => document.documentElement.classList.contains("divine-paused") || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const playButton = root.querySelector(".slide-play");
  function show(index) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === current);
      slide.setAttribute("aria-hidden", String(i !== current));
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === current);
      dot.setAttribute("aria-current", String(i === current));
    });
  }
  function start() {
    clearInterval(slideTimer);
    if (playing && !motionBlocked() && !hovering && !focused && !document.hidden) slideTimer = setInterval(() => show(current + 1), 6500);
    playButton.disabled = motionBlocked();
    playButton.textContent = motionBlocked() ? "Effects paused" : playing ? "Pause" : "Play";
    playButton.setAttribute(
      "aria-label",
      motionBlocked() ? "Slideshow paused by motion preference" : playing ? "Pause slideshow" : "Play slideshow",
    );
  }
  root.querySelector(".slide-prev").addEventListener("click", () => {
    show(current - 1);
    start();
  });
  root.querySelector(".slide-next").addEventListener("click", () => {
    show(current + 1);
    start();
  });
  dots.forEach((dot, i) =>
    dot.addEventListener("click", () => {
      show(i);
      start();
    }),
  );
  playButton.addEventListener("click", () => {
    playing = !playing;
    start();
  });
  root.addEventListener("mouseenter", () => {hovering=true;start();});
  root.addEventListener("mouseleave", () => {hovering=false;start();});
  root.addEventListener("focusin", () => {focused=true;start();});
  root.addEventListener("focusout", (e) => {
    if (!root.contains(e.relatedTarget)) {focused=false;start();}
  });
  document.addEventListener("open-door-motion-change", start);
  document.addEventListener("visibilitychange", start);
  start();
}

// Divine Presence: one observer, decorative layers only, visible content by default.
function initKingdomMotion() {
  // One gentle decorative field for each main region, with smaller reveals on its headings.
  const sections = [...document.querySelectorAll("#main > section, #main > .page-intro, #main > .refined-group, #main > .heritage-flow, #main .continuous-reflection > .scripture-foundation-section")];
  const frames = [...document.querySelectorAll("#main .section-photo, #main .kingdom-page-art-frame, #main .kingdom-art-card, #main .photo-grid figure, #main .center-heading, #main .faq-answer, #main .leadership-member, #main .section-copy")].filter(item => !sections.includes(item));
  const sectionSet = new Set(sections);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const particles = [[8, 22], [92, 79], [13, 9], [94, 35], [62, 12], [5, 74]];

  sections.forEach((section) => {
    if (section.matches(".cinematic-hero, .kingdom-gallery")) {
      section.classList.add("divine-dark");
    }
    const veil = document.createElement("div");
    veil.className = "divine-veil-layer";
    veil.setAttribute("aria-hidden", "true");
    section.classList.add("flow-region");
    section.prepend(veil);

    if (section.matches(".cinematic-hero, .kingdom-gallery, .scripture-foundation-section")) {
      const layer = document.createElement("div");
      layer.className = "divine-particle-layer";
      layer.setAttribute("aria-hidden", "true");
      particles.forEach(([x, y], index) => {
        const dot = document.createElement("span");
        dot.style.left = `${x}%`;
        dot.style.top = `${y}%`;
        dot.style.setProperty("--mote-size", `${2 + index % 3}px`);
        dot.style.setProperty("--mote-duration", `${16 + index % 5 * 2}s`);
        dot.style.setProperty("--mote-delay", `${-(index % 6) * 1.4}s`);
        if (index % 4 === 1) dot.classList.add("flow-sparkle");
        layer.append(dot);
      });
      section.prepend(layer);
    }
  });
  document.querySelectorAll(".mission-grid").forEach((grid) => {
    grid.querySelectorAll(".mission-card").forEach((card, index) => {
      card.style.setProperty("--divine-order", index);
    });
  });

  let paused = false;
  try { paused = localStorage.getItem("open-door-effects-paused") === "true"; } catch (_) {}
  let observer;
  const root = document.documentElement;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "divine-motion-toggle";
  button.textContent = "Pause visual effects";
  button.setAttribute("aria-pressed", "false");
  document.querySelector(".footer-bottom")?.append(button);

  function applyMotionPreference() {
    observer?.disconnect();
    root.classList.toggle("divine-paused", paused || motion.matches);
    document.dispatchEvent(new Event("open-door-motion-change"));
    button.hidden = motion.matches;
    button.setAttribute("aria-pressed", String(paused));
    button.textContent = paused ? "Resume visual effects" : "Pause visual effects";
    if (paused || motion.matches || !("IntersectionObserver" in window)) return;
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add(sectionSet.has(entry.target) ? "divine-in" : "divine-float");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -5% 0px" });
    [...sections, ...frames].forEach((item) => {
      if (!item.classList.contains("divine-in") && !item.classList.contains("divine-float")) observer.observe(item);
    });
  }
  button.addEventListener("click", () => {
    paused = !paused;
    try { localStorage.setItem("open-door-effects-paused", String(paused)); } catch (_) {}
    applyMotionPreference();
  });
  motion.addEventListener?.("change", applyMotionPreference);
  applyMotionPreference();
}

function initArtworkViewer() {
  const links = document.querySelectorAll(".art-expand");
  if (!links.length || typeof HTMLDialogElement === "undefined") return;
  const dialog = document.createElement("dialog");
  dialog.className = "royal-art-dialog";
  dialog.setAttribute("aria-labelledby", "royal-art-title");
  dialog.innerHTML = `<button type="button" class="art-close" aria-label="Close artwork">Close ×</button><img alt=""><h2 id="royal-art-title"></h2><p></p>`;
  document.body.append(dialog);
  let opener;
  links.forEach(anchor => anchor.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    opener = anchor;
    const figure = anchor.closest("figure");
    const img = dialog.querySelector("img");
    img.src = anchor.href;
    img.alt = anchor.querySelector("img").alt;
    dialog.querySelector("h2").textContent = figure.querySelector("strong").textContent;
    dialog.querySelector("p").textContent = figure.querySelector("small").textContent;
    dialog.showModal();
    dialog.querySelector("button").focus();
  }));
  dialog.querySelector("button").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => opener?.focus());
}

// Clipboard fallback for browsers without the modern Clipboard API.
function fallbackCopyAddress() {
  const input = document.createElement("textarea");
  input.value = CHURCH_ADDRESS;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.append(input);
  input.select();
  try {
    return document.execCommand("copy");
  } finally {
    input.remove();
  }
}

function initCopyAddress() {
  document.querySelectorAll(".copy-address").forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", async () => {
      const status = button.parentElement.querySelector(".copy-status");
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(CHURCH_ADDRESS);
          copied = true;
        }
      } catch (_) {
        // A denied clipboard permission can still allow the legacy fallback.
      }
      if (!copied) {
        try { copied = fallbackCopyAddress(); } catch (_) { /* show manual alternative */ }
      }
      status.textContent = copied
        ? "Address copied."
        : `Copy this address manually: ${CHURCH_ADDRESS}`;
      button.focus({ preventScroll: true });
    });
  });
}

function route() {
  const relativePath = location.pathname.slice(SITE_BASE.length);
  const segment = relativePath.split("/").filter(Boolean)[0];
  const page = !segment || segment === "index.html" ? "home" : segment;
  const validPage = Object.prototype.hasOwnProperty.call(pages, page)
    ? page
    : "home";
  // Preserve the pre-rendered HTML and its anchors; initialize interactions only.
  if (!document.querySelector("#app #main")) {
    document.getElementById("app").innerHTML =
      `${header(validPage)}<main id="main" tabindex="-1">${pages[validPage]()}</main>${footer(validPage)}`;
  }
  // Re-evaluate events on opening a page, even if the HTML build is old.
  const eventSection = document.querySelector(".upcoming-events-section");
  if (eventSection && UPCOMING_EVENTS.length) {
    const template = document.createElement("template");
    template.innerHTML = upcomingEventsSection({ showAllLink: validPage !== "events" }).trim();
    eventSection.replaceWith(template.content.firstElementChild);
  }
  initKingdomMotion();
  initSlideshow();
  initArtworkViewer();
  initCopyAddress();
  initializeChurchForms();
  document.title =
    document.querySelector("title")?.textContent || "Open Door Church";
  const menu = document.querySelector(".menu-toggle");
  document.documentElement.classList.add("navigation-ready");
  menu.addEventListener("click", () => {
    const expanded = menu.getAttribute("aria-expanded") === "true";
    menu.setAttribute("aria-expanded", String(!expanded));
    menu.setAttribute(
      "aria-label",
      expanded ? "Open navigation" : "Close navigation",
    );
    document.getElementById("primary-nav").classList.toggle("open", !expanded);
  });
  document.getElementById("primary-nav").addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      menu.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-label", "Open navigation");
      document.getElementById("primary-nav").classList.remove("open");
    }
  });
  menu.closest(".site-header").addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      menu.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-label", "Open navigation");
      document.getElementById("primary-nav").classList.remove("open");
      if (menu.offsetWidth) menu.focus();
    }
  });
  document.addEventListener("pointerdown", (event) => {
    if (menu.getAttribute("aria-expanded") !== "true" || menu.closest(".site-header").contains(event.target)) return;
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Open navigation");
    document.getElementById("primary-nav").classList.remove("open");
  });
  // Let native navigation restore scroll positions on Back and Forward.
}
if (typeof document !== "undefined") {
  document.addEventListener("click", (event) => {
    const topLink = event.target.closest(".back-to-top");
    if (topLink) {
      event.preventDefault();
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: document.documentElement.classList.contains("divine-paused") || window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
      document.querySelector("#main")?.focus({ preventScroll: true });
    }
  });
  route();
}
