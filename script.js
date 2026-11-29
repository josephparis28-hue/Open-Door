"use strict";

/* Shared page templates. Verified external destinations are defined below. */
const SITE_BASE =
  typeof document !== "undefined"
    ? new URL(".", document.currentScript.src).pathname.replace(/\/$/, "")
    : typeof BUILD_BASE !== "undefined"
      ? BUILD_BASE
      : "/Open-Door";

const NAV = [
  ["home", "Home"],
  ["about", "Our History"],
  ["pastor", "Our Pastor"],
  ["beliefs", "What We Believe"],
  ["vision", "Vision & Mission"],
  ["ministries", "Ministries"],
  ["events", "Events"],
  ["sermons", "Sermons"],
  ["visit", "Plan Your Visit"],
  ["giving", "Giving"],
  ["contact", "Contact"],
];
const IMAGES = {
  hero: SITE_BASE + "/assets/images/worship-hero.webp",
  exterior: SITE_BASE + "/assets/images/church-exterior.webp",
  welcome: SITE_BASE + "/assets/images/welcome-area.webp",
  sanctuary: SITE_BASE + "/assets/images/sanctuary.webp",
  pulpit: SITE_BASE + "/assets/images/pulpit.webp",
};
const link = (page, label, cls = "", current = false) =>
  `<a class="${cls}" href="${page === "home" ? `${SITE_BASE}/` : `${SITE_BASE}/${page}/`}"${current ? ' aria-current="page"' : ""}>${label}</a>`;
// Intrinsic dimensions reserve image space; CSS retains the approved frame.
const PHOTO_DIMENSIONS = {
  "pulpit.webp": [
    1350,
    1800
  ],
  "sanctuary.webp": [
    1800,
    1350
  ],
  "church-exterior.webp": [
    1800,
    1154
  ],
  "worship-hero.webp": [
    1012,
    1800
  ],
  "welcome-area.webp": [
    1800,
    1095
  ]
};
function photoDimensions(src) {
  const dimensions = PHOTO_DIMENSIONS[src.split("/").pop()];
  return dimensions ? `width="${dimensions[0]}" height="${dimensions[1]}"` : "";
}
const image = (src, alt, cls = "", eager = false) =>
  `<img class="${cls}" src="${src}" alt="${alt}" ${photoDimensions(src)} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
// One address and one directions component for every page.
const CHURCH_ADDRESS = SITE_CONTENT.CHURCH.address;
const CHURCH_EMAIL = SITE_CONTENT.CHURCH.email;
const emailLink = () => `<a class="church-email" href="mailto:${escapeHtml(CHURCH_EMAIL)}">${escapeHtml(CHURCH_EMAIL)}</a>`;
const FACEBOOK_URL = "https://www.facebook.com/share/1DZhR4D1Pu/?mibextid=wwXIfr";
const MAP_DESTINATION = encodeURIComponent(CHURCH_ADDRESS);
const MAP_LINKS = {
  google: `https://www.google.com/maps/dir/?api=1&destination=${MAP_DESTINATION}`,
  apple: `https://maps.apple.com/directions?destination=${MAP_DESTINATION}&mode=driving`,
};
function directionsLinks() {
  return `<span class="direction-options">
    <a class="direction-link" href="${escapeHtml(MAP_LINKS.google)}" target="_blank" rel="noopener noreferrer" aria-label="Get directions using Google Maps">Google Maps</a>
    <a class="direction-link" href="${escapeHtml(MAP_LINKS.apple)}" target="_blank" rel="noopener noreferrer" aria-label="Get directions using Apple Maps">Apple Maps</a>
    <button type="button" class="copy-address" data-added-map-copy hidden>Copy address</button>
    <span class="copy-status" role="status" aria-live="polite" data-added-map-copy></span>
  </span>`;
}

const eyebrow = (text) => `<p class="eyebrow">${text}</p>`;
const intro = (kicker, title, desc) =>
  `<div class="page-intro container">${eyebrow(kicker)}<h1>${title}</h1><p class="lead">${desc}</p></div>`;
const unavailable = (label) =>
  `<span class="coming-soon" aria-label="${label} link to be added">${label} <small>Coming soon</small></span>`;

// Edit data/service-times.json. Leave times blank until confirmed.
// Add or remove entries as needed. Example time format: '10:30 AM'.
const SERVICE_SCHEDULE = SITE_CONTENT.SERVICE_SCHEDULE;

// Edit data/events.json. Keep the array empty until dates are confirmed.
// Example: { title: 'Church Fellowship', date: '2027-01-17', time: '6:00 PM', location: 'Church fellowship hall', description: 'Join us for fellowship.' }
const UPCOMING_EVENTS = SITE_CONTENT.UPCOMING_EVENTS;

// Interpret calendar dates in the church's time zone.
function churchCalendarDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const get = (type) => parts.find((part) => part.type === type).value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}
function upcomingEventsSection({ showAllLink = true } = {}) {
  const today = churchCalendarDate();
  const upcoming = UPCOMING_EVENTS.filter((event) => {
    if (!event || !event.title || !/^\d{4}-\d{2}-\d{2}$/.test(event.date)) return false;
    const date = new Date(`${event.date}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === event.date && event.date >= today;
  }).sort((a, b) => a.date.localeCompare(b.date));
  const visibleEvents = showAllLink ? upcoming.slice(0, 3) : upcoming;

  return `
    <section class="section upcoming-events-section" aria-labelledby="upcoming-events-title">
      <div class="container">
        <div class="upcoming-events-header">
          <div>
            ${eyebrow("Gather with us")}
            <h2 id="upcoming-events-title">Upcoming Events</h2>
            <p>Join us for worship, fellowship, and opportunities to grow together.</p>
          </div>
          ${showAllLink ? link("events", "View All Events", "button button-outline") : ""}
        </div>
        ${
          visibleEvents.length
            ? `
          <div class="upcoming-events-grid">
            ${visibleEvents
              .map(
                (event) => `
              <article class="upcoming-event-card">
                <p class="upcoming-event-date">${escapeScheduleText(event.date)}</p>
                <h3>${escapeScheduleText(event.title)}</h3>
                ${event.time ? `<p><strong>Time:</strong> ${escapeScheduleText(event.time)}</p>` : ""}
                ${event.location ? `<p><strong>Location:</strong> ${escapeScheduleText(event.location)}</p>` : ""}
                ${event.description ? `<p>${escapeScheduleText(event.description)}</p>` : ""}
              </article>
            `,
              )
              .join("")}
          </div>
        `
            : `
          <div class="upcoming-events-empty">
            <div class="upcoming-events-empty-icon" aria-hidden="true">✦</div>
            <div>
              <h3>Events will be announced here</h3>
              <p>Follow the church’s official Facebook page for upcoming events and announcements.</p>
              <a class="text-link" href="${FACEBOOK_URL}" target="_blank" rel="noopener noreferrer">Church announcements on Facebook ↗</a>
            </div>
          </div>
        `
        }
      </div>
    </section>
  `;
}

function escapeScheduleText(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

function groupedServices() {
  const days = new Map();
  for (const service of SERVICE_SCHEDULE) {
    if (!days.has(service.day)) days.set(service.day, []);
    days.get(service.day).push(service);
  }
  return [...days];
}

function serviceTimesSection() {
  return `
    <section class="section service-times-section excellence-schedule" aria-labelledby="service-times-title">
      <div class="container">
        <div class="service-times-heading">
          ${eyebrow("Join us in worship")}
          <h2 id="service-times-title">Service Times</h2>
          <p>We look forward to worshiping with you.</p>
        </div>
        <div class="service-times-grid">
          ${groupedServices().map(([day, services]) => `
            <article class="service-time-card">
              <h3 class="service-time-day">${escapeScheduleText(day)}</h3>
              <dl class="service-time-list">
                ${services.map(service => `
                  <div class="service-time-entry">
                    <dt>${escapeScheduleText(service.name)}</dt>
                    <dd class="service-time-value">${service.time ? escapeScheduleText(service.time) : "Time to be announced"}</dd>
                  </div>
                `).join("")}
              </dl>
            </article>
          `).join("")}
        </div>
      </div>
    </section>
  `;
}

const mission = [
  {
    name: "Imagine",
    summary:
      "See beyond present circumstances through faith, trusting in God’s power and purpose.",
    verse: "Ephesians 3:20, Hebrews 11:1",
    number: "01",
  },
  {
    name: "Innovate",
    summary: "Apply God’s Word with wisdom, creativity, and excellence, using the gifts He has given us.",
    verse: "Colossians 3:23, Exodus 35:31–32",
    number: "02",
  },
  {
    name: "Initiate",
    summary: "Put faith into action through obedience to God’s Word and faithful service.",
    verse: "James 1:22, James 2:17",
    number: "03",
  },
  {
    name: "Investigate",
    summary:
      "Search the Scriptures, seek God’s wisdom, and exercise spiritual discernment.",
    verse: "James 1:5, Acts 17:11",
    number: "04",
  },
];
function missionCards() {
  return mission.map((m) => `
    <article class="mission-card">
      <span class="card-number">${m.number}</span>
      <h3>${m.name}</h3>
      <p>${m.summary}</p>
      <span class="verse">${m.verse}</span>
    </article>
  `).join("");
}

const beliefs = [
  [
    "The Trinity",
    "We believe in one God, eternally existing in three distinct persons: the Father, the Son, and the Holy Spirit, who are equal in divine nature, power, and glory.",
    "Matthew 28:19, John 1:1, 2 Corinthians 13:14",
  ],
  [
    "The Infallibility of Scripture",
    "We believe the Bible is the inspired, infallible, and authoritative Word of God. This is our final standard for life.",
    "2 Timothy 3:16–17, 2 Peter 1:20–21",
  ],
  [
    "Divine Healing",
    "We believe God has the power to heal and restore us. We believe that God hears us when we ask in faith according to His will. Jesus Christ is the same yesterday, today, and forever.",
    "James 5:14–16, Psalm 147:3, 1 John 5:14, Hebrews 13:8",
  ],
  [
    "The Gifts of the Spirit",
    "We believe the Holy Spirit remains active today, empowering believers with spiritual gifts for the edification of the Church and the advancement of God’s Kingdom.",
    "1 Corinthians 12:4–7, 14:12",
  ],
];

const visitSteps = () =>
  `<section class="section section-muted" aria-labelledby="visit-steps-title"><div class="container center-heading">${eyebrow("Your first Sunday")}<h2 id="visit-steps-title">You Are Welcome Here</h2><p>A simple guide to getting acquainted with Open Door Church.</p></div><div class="container visit-steps"><article><span>01</span><h3>Explore the Church</h3><p>See photos of the exterior, welcome area, and sanctuary before your visit.</p></article><article><span>02</span><h3>Check the Details</h3><p>See our current service schedule. Get directions to ${escapeHtml(CHURCH_ADDRESS)}.</p></article><article><span>03</span><h3>Come as You Are</h3><p>Join us as we gather around worship, fellowship, and the Word of God.</p></article></div></section>`;
const visitFAQ = () =>
  `<section class="section container faq-layout" aria-labelledby="faq-title"><div>${eyebrow("Good to know")}<h2 id="faq-title">First Visit Questions</h2><p>We want your visit to feel comfortable and straightforward.</p></div><div class="faq-list"><details><summary>Where is Open Door Church located?</summary><p>Open Door Church is at ${escapeHtml(CHURCH_ADDRESS)}<br>${directionsLinks()}</p></details><details><summary>What time are services?</summary><p>${groupedServices().map(([day, services]) => `<strong>${escapeScheduleText(day)}:</strong> ${services.map(service => `${escapeScheduleText(service.name)} at ${service.time ? escapeScheduleText(service.time) : "a time to be announced"}`).join("; ")}`).join("<br>")}.</p></details><details><summary>What will I find inside?</summary><p>Take a look at the welcome area and sanctuary photos on this page to become familiar with the space.</p></details><details><summary>How can I contact the church?</summary><p>Email ${emailLink()} or visit our ${link("contact", "Contact page")}.</p></details></div></section>`;
// Accessible, reusable forms for contact, first-time visitors, and prayer requests.
function churchForm(type) {
  const configurations = {
    contact: {
      heading: "Send Us a Message",
      description: "Have a question? Send a message to the church team.",
      topic: true,
    },
    visit: {
      heading: "Planning Your Visit?",
      description: "We would love to welcome you.",
      date: true,
      guests: true,
    },
    prayer: {
      heading: "Share a Prayer Request",
      description:
        "Share what is on your heart. Please avoid including medical or other highly sensitive details.",
    },
  };
  const configuration = configurations[type];
  const isPrayer = type === "prayer";
  const nameField = isPrayer ? "Your name (optional)" : "Your name";
  const required = isPrayer ? "" : "required";

  return `
    <section class="section form-section" aria-labelledby="${type}-form-title">
      <div class="container form-layout">
        <div class="form-intro">
          ${eyebrow("Connect with Open Door")}
          <h2 id="${type}-form-title">${configuration.heading}</h2>
          <p>${configuration.description}</p>
          <p class="form-privacy-note">Your email app will open with your message ready to send. Press Send to deliver it.</p>
        </div>
        <form class="church-form" data-form-type="${type}" method="post" action="#">
          <p class="form-email-fallback">Email us directly at ${emailLink()} if the form is unavailable.</p>
          <fieldset class="church-form-fields" disabled>
            <legend class="visually-hidden">${configuration.heading}</legend>
          <div class="form-row">
            <div class="form-field">
              <label for="${type}-name">${nameField}</label>
              <input id="${type}-name" name="name" type="text" maxlength="100" autocomplete="name" ${required}>
            </div>
            <div class="form-field">
              <label for="${type}-email">Email address ${isPrayer ? "(optional)" : ""}</label>
              <input id="${type}-email" name="email" type="email" maxlength="254" autocomplete="email" ${required}>
            </div>
          </div>
          <div class="form-field">
            <label for="${type}-phone">Phone number (optional)</label>
            <input id="${type}-phone" name="phone" type="tel" maxlength="30" autocomplete="tel">
          </div>
          ${
            configuration.topic
              ? `
            <div class="form-field">
              <label for="${type}-topic">What is your message about?</label>
              <select id="${type}-topic" name="topic" required>
                <option value="">Select a topic</option>
                <option value="general">General Questions</option>
                <option value="pastoral">Pastoral Care</option>
                <option value="ministry">Ministries</option>
                <option value="events">Church Events</option>
                <option value="website">Website Support</option>
              </select>
            </div>
            <div class="form-field">
              <label for="${type}-subject">Subject</label>
              <input id="${type}-subject" name="subject" type="text" maxlength="120" required>
            </div>`
              : ""
          }
          ${
            configuration.date
              ? `
            <div class="form-row">
              <div class="form-field">
                <label for="${type}-date">Planned visit date (optional)</label>
                <input id="${type}-date" name="visitDate" type="date">
              </div>
              <div class="form-field">
                <label for="${type}-guests">Number of guests (optional)</label>
                <input id="${type}-guests" name="guests" type="number" min="1" max="30">
              </div>
            </div>`
              : ""
          }
          <div class="form-field">
            <label for="${type}-message">${isPrayer ? "Prayer request" : "Message"}</label>
            <textarea id="${type}-message" name="message" rows="6" minlength="5" maxlength="4000" required></textarea>
          </div>
          ${
            type === "visit"
              ? `<label class="form-checkbox">
            <input name="consent" type="checkbox" value="true" required>
            I agree to have this information used to respond to my request.
          </label>`
              : ""
          }
          <div class="form-field form-anti-spam" aria-hidden="true">
            <label for="${type}-website">Website</label>
            <input id="${type}-website" name="website" type="text" tabindex="-1" autocomplete="off">
          </div>
          
          <button class="button button-primary form-submit" type="submit">Open ${isPrayer ? "Prayer Email" : "Email"}</button>
          </fieldset>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>`;
}

const centennialTimeline = () =>
  `<section class="section timeline-section"><div class="container"><div class="center-heading">${eyebrow("Our story continues")}<h2>A Century of Faith and Purpose</h2><p>Honoring our beginning and looking ahead without losing sight of the Kingdom of Heaven.</p></div><div class="timeline-grid"><article><span class="timeline-year">1926</span><h3>A Church Is Established</h3><p>Open Door Church was established in November 1926.</p></article><article><span class="timeline-year">2026</span><h3>A Century of Faith</h3><p>November 2026 marks 100 years since the church’s establishment.</p></article><article><span class="timeline-year">Beyond</span><h3>Our Mission Continues</h3><p>We remain committed to equipping believers spiritually and naturally.</p></article></div></div></section>`;

const SLIDES = [
  {
    src: IMAGES.hero,
    alt: "Church service at the pulpit",
    title: "Gather in Faith",
    subtitle: "A place to worship and grow in God’s Word.",
  },
  {
    src: IMAGES.sanctuary,
    alt: "Open Door Church sanctuary",
    title: "A Place to Belong",
    subtitle: "Discover a welcoming place for worship and fellowship.",
  },
  {
    src: IMAGES.exterior,
    alt: "Exterior of Open Door Church",
    title: "100 Years of Faith",
    subtitle: "Honoring our legacy since November 1926.",
  },
  {
    src: IMAGES.pulpit,
    alt: "Open Door Church pulpit and cross",
    title: "Rooted in Truth",
    subtitle: "God’s Word remains our standard.",
  },
];
function slideshow() {
  return `<section class="section showcase-section" aria-labelledby="showcase-title"><div class="container"><div class="section-topline">${eyebrow("Worship and fellowship")}<span class="fine-rule"></span></div><div class="section-heading-row"><h2 id="showcase-title">Life at Open Door</h2><p>A glimpse of the people, spaces, and heritage of Open Door Church.</p></div><div class="church-slideshow" aria-roledescription="carousel" aria-label="Church photographs"><div class="slide-stage">${SLIDES.map((slide, i) => `<figure class="church-slide ${i === 0 ? "is-active" : ""}" aria-hidden="${i !== 0}"><img src="${slide.src}" alt="${slide.alt}" ${photoDimensions(slide.src)} loading="${i === 0 ? "eager" : "lazy"}"><figcaption><strong>${slide.title}</strong><span>${slide.subtitle}</span></figcaption></figure>`).join("")}</div><div class="slide-toolbar"><button type="button" class="slide-arrow slide-prev" aria-label="Previous photo">←</button><div class="slide-dots" aria-label="Choose a photo">${SLIDES.map((_, i) => `<button type="button" class="slide-dot ${i === 0 ? "is-active" : ""}" data-slide="${i}" aria-label="Show photo ${i + 1}" aria-current="${i === 0}"></button>`).join("")}</div><button type="button" class="slide-arrow slide-next" aria-label="Next photo">→</button><button type="button" class="slide-play" aria-label="Pause slideshow">Pause</button></div></div></div></section>`;
}
const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
let slideTimer;
const kingdomScenes = SITE_CONTENT.kingdomScenes;

function kingdomGallery() {
  return `
    <section class="section kingdom-gallery" aria-labelledby="kingdom-gallery-title">
      <div class="container">
        <div class="kingdom-heading">
          ${eyebrow("Kingdom of Heaven • Scripture-inspired")}
          <h2 id="kingdom-gallery-title">The Majesty of God’s Kingdom</h2>
        </div>
        <div class="kingdom-art-grid">
          ${kingdomScenes
            .filter((scene) => scene.set === 1)
            .map(
              (scene) => `
            <figure class="kingdom-art-card reveal-on-scroll">
              <a class="art-expand" href="${SITE_BASE}/assets/images/kingdom/${scene.file || `set-${scene.set}-${scene.slug}.webp`}" aria-label="Enlarge ${scene.title}">
              <img
                src="${SITE_BASE}/assets/images/kingdom/${scene.file || `set-${scene.set}-${scene.slug}.webp`}"
                alt="Scripture-inspired artwork: ${scene.title}"
                loading="lazy"
                decoding="async"
                width="${scene.width || 512}"
                height="${scene.height || 432}"
              >
              </a>
              <figcaption>
                <strong>${scene.title}</strong>
                <small>${scene.verse}</small>
              </figcaption>
            </figure>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

// Full lettered versions of cropped scenes, fitted into the original banner dimensions.
const FULL_BANNER_ART = {
  "set-1-living-word-scene.webp": ["set-1-living-word-display.webp", 512, 328],
  "set-1-holy-spirit-scene.webp": ["set-1-holy-spirit-display.webp", 512, 328],
  "set-2-cross-scene.webp": ["set-2-cross.webp", 512, 260],
};

function kingdomBanner(slug, title, subtitle) {
  const full = FULL_BANNER_ART[slug];
  const file = full ? full[0] : slug;
  const frameRatio = full ? ` style="--banner-frame-ratio: ${full[1]} / ${full[2]}" class="full-lettered-banner"` : "";
  return `
    <section class="kingdom-banner reveal-on-scroll" aria-label="${title}">
      <img src="${SITE_BASE}/assets/images/kingdom/${file}"${frameRatio} alt="" loading="lazy" decoding="async">
      <div class="container kingdom-banner-content kingdom-glass">
        <p class="eyebrow">The Kingdom of Heaven</p>
        <h2>${title}</h2>
        <p>${subtitle}</p>
      </div>
    </section>
  `;
}

// Scripture references and summaries are visible HTML, not text embedded in artwork.
// KJV quotations below are short and the remaining references are thematic summaries.
const scriptureFoundations = SITE_CONTENT.scriptureFoundations;

// BEGIN PORTABLE KINGDOM ARTWORK
const KINGDOM_PAGE_ART = SITE_CONTENT.KINGDOM_PAGE_ART;

function kingdomPageArtwork(page) {
    const files = KINGDOM_PAGE_ART[page] || [];
    if (!files.length) return "";
    return `<div class="kingdom-page-art" >
        ${files.map(([file, title, verse, alt = title]) => `<figure class="kingdom-page-art-frame">
            <img src="${SITE_BASE}/assets/images/kingdom/${file}" alt="${alt}" loading="lazy" decoding="async">
            <figcaption><strong>${title}</strong><small>${verse}</small></figcaption>
        </figure>`).join("")}
    </div>`;
}
// END PORTABLE KINGDOM ARTWORK

function scriptureSection(page) {
  const verses = scriptureFoundations[page] || [];
  if (!verses.length) return "";
  return `
    <section class="section scripture-foundation-section" aria-labelledby="scripture-${page}-title">
      <div class="container">
        <div class="center-heading">
          ${eyebrow("Our Foundation Is Jesus Christ · 1 Corinthians 3:11")}
          <h2 id="scripture-${page}-title">Grounded in God’s Word</h2>
          
        </div>
        ${kingdomPageArtwork(page)}
        <div class="scripture-foundation-grid">
          ${verses
            .map(
              ([reference, quotation, explanation]) => `
            <article class="scripture-foundation-card">
              <p class="scripture-reference">${escapeHtml(reference)} · KJV${quotation ? "" : " · Summary"}</p>
              ${quotation ? `<blockquote><p>${escapeHtml(quotation)}</p></blockquote>` : ""}
              <p>${escapeHtml(explanation)}</p>
            </article>
          `,
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}

// The same four principles appear on Home; Vision adds the biblical applications.
function missionScriptures() {
  const applications = [
    ["Ephesians 3:20", "In Paul’s prayer for spiritual strength and growth in Christ, God is able to do beyond all we ask or think."],
    ["Isaiah 43:19", "In its original context, God promises restoration to His people. This is not a promise that every new idea will succeed."],
    ["James 2:17", "Living faith expresses itself in action."],
    ["Acts 17:11", "Examine the Scriptures carefully."],
  ];
  return `
    <section class="section harmony-mission" aria-labelledby="mission-scripture-title">
      <div class="container center-heading">
        ${eyebrow("Our mission")}
        <h2>Equipping Believers Spiritually and Naturally</h2>
        <p>Our mission is to equip believers spiritually and naturally through the truth of God’s Word, the guidance of the Holy Spirit, and the practical application of biblical principles. Our four guiding principles help connect biblical truth to purposeful action.</p>
      </div>
      <div class="container harmony-mission-note">
        ${eyebrow("Scripture and our four principles")}
        <h3 id="mission-scripture-title">Living the Word</h3>
        <p>These are applications of biblical principles, not claims that the verses name our four principles.</p>
      </div>
      <div class="container mission-grid harmony-principles">
        ${mission.map((principle, index) => {
          const [reference, description] = applications[index];
          return `
            <article class="mission-card">
              <span class="card-number">${principle.number}</span>
              <h3>${principle.name}</h3>
              <p>${principle.summary}</p>
              <span class="verse">${principle.verse}</span>
              <div class="harmony-application">
                <p class="scripture-reference">${reference} · KJV · Application</p>
                <p>${description}</p>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

// Edit data/pastor.json only with approved information and a permitted photograph.
function pastorProfile() {
  const pastor = SITE_CONTENT.PASTOR;
  const name = String(pastor.name || "").trim();
  const biography = Array.isArray(pastor.biography)
    ? pastor.biography.filter(paragraph => typeof paragraph === "string" && paragraph.trim())
    : [];
  const photo = String(pastor.photo || "").trim();
  const hasPhoto = /^assets\/images\/[A-Za-z0-9_./-]+\.(webp|jpg|jpeg|png)$/i.test(photo)
    && !photo.split("/").includes("..");
  return `
    <section class="section container pastor-profile${hasPhoto ? " split-section" : " narrow"}" aria-labelledby="pastor-story-title">
      ${hasPhoto ? `<figure class="section-photo pastor-portrait">${image(`${SITE_BASE}/${escapeHtml(photo)}`, name ? `Portrait of ${escapeHtml(name)}` : "Portrait of our pastor")}</figure>` : ""}
      <div class="section-copy">
        ${eyebrow("Our leader")}
        <h2 id="pastor-story-title">${name ? escapeHtml(name) : "Our Pastor’s Story"}</h2>
        ${biography.length ? biography.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("") : "<p>A brief biography of our pastor will be shared here soon.</p>"}
        <div class="pastor-actions actions">
          ${link("sermons", "Watch Services", "button button-primary")}
          ${link("contact", "Connect With Us", "button button-outline")}
        </div>
      </div>
    </section>
  `;
}

const pages = {
  home: () => `
    <section class="cinematic-hero" aria-labelledby="hero-title">
      <div class="cinematic-hero-photo" role="img" aria-label="Scripture-inspired golden gates opening into radiant light"></div>
      <div class="cinematic-hero-light" aria-hidden="true"></div>
      <div class="cinematic-hero-shade"></div>
      <div class="container cinematic-hero-content">
        <div class="cinematic-kicker"><span class="kicker-line"></span> ESTABLISHED NOVEMBER 1926 <span class="kicker-line"></span></div>
        <h1 id="hero-title">Rooted in Truth.<br><em>Equipped to Win.</em></h1>
        <p class="cinematic-lead">A legacy of faith. A future of purpose.</p>
        <p class="cinematic-description">Welcome to Open Door Church, where Jesus Christ is our foundation, God’s Word is our standard, and we walk by faith. We are committed to equipping believers spiritually and naturally to walk in the victory of Jesus Christ and fulfill God’s purpose for their lives.</p>
        <div class="actions cinematic-actions">${link("visit", "Plan Your Visit", "button button-brass")}${link("sermons", "Watch Services", "button button-ghost")}</div>
      </div>
      <div class="cinematic-bottom"><span>OPEN DOOR CHURCH</span><span>100 YEARS OF FAITH · 1926–Present</span></div>
    </section>
    ${serviceTimesSection()}
    <div class="home-group home-media">
    ${slideshow()}
    <section class="section latest-message" aria-labelledby="latest-title"><div class="container latest-message-layout"><div class="latest-message-copy">${eyebrow("Worship beyond Sunday")}<h2 id="latest-title">Growing Through the Word</h2><p>Explore worship services and biblical teaching from Open Door Church. Watch services on our official Facebook page.</p>${link("sermons", "Explore Sermons & Media", "button button-primary")}</div><a class="latest-message-art" href="${FACEBOOK_URL}" target="_blank" rel="noopener noreferrer" aria-label="Watch Open Door Church services on Facebook (opens in a new tab)" style="display: block; text-decoration: none;"><img src="${IMAGES.pulpit}" alt="Open Door Church pulpit and cross" ${photoDimensions(IMAGES.pulpit)} loading="lazy"><div class="latest-message-art-overlay"><span class="video-play-symbol" aria-hidden="true">▶</span><strong>Watch Our Services</strong><small>Watch on Facebook</small></div></a></div></section>
    </div>
    ${upcomingEventsSection()}
    ${kingdomGallery()}
    <div class="home-group home-heritage">
    <section class="heritage-band"><div class="container heritage-grid"><div><strong>1926</strong><span>Established</span></div><div><strong>100</strong><span>Years of ministry in 2026</span></div><div><strong>4</strong><span>Mission principles</span></div></div></section>
    <section class="section anniversary-feature" aria-labelledby="centennial-heading"><div class="container anniversary-inner"><div class="anniversary-emblem" aria-label="Celebrating 100 years, 1926 to 2026"><strong>100</strong><span>Years of Faith</span><small>1926–Present</small></div><div>${eyebrow("Our centennial legacy")}<h2 id="centennial-heading">A Century of Faithfulness</h2><p>Since November 1926, Open Door Church has stood on the foundation of God’s Word. We look forward with gratitude, faith, and purpose as we honor a century of ministry.</p>${link("about", "Explore Our History", "text-link")}</div></div></section>
    <section class="section container split-section"><div class="section-photo">${image(IMAGES.exterior, "Exterior of Open Door Church with its brick sign")}</div><div class="section-copy">${eyebrow("Who we are")}<h2>A Legacy of Faith.<br>A Future of Purpose.</h2><p>Through generations and changes in leadership, Open Door has remained anchored in God’s Word as the standard for life.</p></div></section>
    </div>
    <div class="home-group home-mission">
    <section class="section section-muted"><div class="container center-heading">${eyebrow("Our mission")}<h2>Equipping Believers to Win</h2><p>Four principles shape how we pursue God’s purpose with faith, wisdom, and excellence.</p></div><div class="container mission-grid">${missionCards()}</div><div class="center-action">${link("vision", "Explore Our Vision & Mission", "button button-outline")}</div></section>
    </div>
    <div class="home-group home-foundation">
    <section class="section statement-section"><div class="container statement-inner"><h2>God’s Word Remains Our Standard.</h2><p>Grounded in truth. Growing in Christ. Walking by faith. Serving with excellence.</p>${link("beliefs", "What We Believe", "button button-light")}</div></section>
  
    ${scriptureSection("home")}
    </div>`,
  about:
    () => `${intro("Our heritage", "A Century of Faith", "Established in November 1926, Open Door Church has served generations of believers, remaining committed to the truth of God’s Word. As we honor our heritage, we look forward in faith, trusting God to guide the generations to come.")}
    <section class="section container split-section"><div class="section-photo">${image(IMAGES.exterior, "Open Door Church exterior and entrance")}</div><div class="section-copy">${eyebrow("Established 1926")}<h2>An Unchanging Foundation</h2><p>Through seasons of growth and transitions of leadership, the church has remained anchored in God’s Word as its standard for life.</p><p>Guided by a Winner’s Mindset, Open Door seeks to equip believers to walk in Christ’s victory spiritually and naturally. We are grounded in truth and growing in Christ, even through trials.</p></div></section>
    <div class="heritage-flow">
      ${kingdomBanner("set-2-throne-room-scene.webp", "A Heritage of Faith", "Our history is grounded in the Word of God.")}
      ${centennialTimeline()}
    </div>
    <div class="refined-group about-next">
    <section class="section section-muted"><div class="container center-heading">${eyebrow("1926–Present")}<h2>Honoring 100 Years</h2><p>We celebrate the faithfulness of God and the generations who have helped carry the ministry forward.</p></div></section>
    <section class="section container split-section reverse"><div class="section-photo">${image(IMAGES.welcome, "Open Door Church welcome area with chairs and wall decorations")}</div><div class="section-copy">${eyebrow("Looking ahead")}<h2>Moving Forward in Faith</h2><p>Our commitment remains to stand on biblical truth, cultivate faith, and pursue excellence in serving God and others.</p><div class="actions">${link("vision", "Our Vision & Mission", "text-link")}${link("pastor", "Our Pastor", "text-link")}</div></div></section>
    </div>
    ${scriptureSection("about")}`,
  pastor:
    () => `${intro("Leadership at Open Door", "Our Pastor", "A biblical calling to serve, teach God’s Word, and care for His people.")}
    ${pastorProfile()}
    ${scriptureSection("pastor")}`,
  beliefs:
    () => `${intro("Our foundation", "What We Believe", "Our faith is founded upon Jesus Christ, established in the truth of God’s Word, and guided by the Holy Spirit. The Scriptures remain our final authority for faith and practice.")}
    <section class="section container split-section"><div class="section-photo">${image(IMAGES.pulpit, "Open Door Church pulpit and cross")}</div><div class="section-copy">${eyebrow("Grounded in scripture")}<h2>God’s Word Is Our Standard</h2><p>The Holy Spirit guides us in truth. We believe the Bible is the inspired, infallible, and authoritative Word of God.</p><p>We believe the same Spirit who empowered the early Church continues to empower believers today.</p></div></section>
    ${kingdomBanner("set-1-living-word-scene.webp", "The Living Word", "The Scriptures remain our standard for faith and practice.")}
    <section class="section section-muted"><div class="container belief-grid">${beliefs.map(([name, body, reference], i) => `<article class="belief-card"><span class="card-number">0${i + 1}</span><h2>${name}</h2><p>${body}</p><p class="verse">${reference}</p></article>`).join("")}</div></section>
    ${scriptureSection("beliefs")}`,
  vision:
    () => `${intro("Our purpose", "Vision & Mission", "A Winner’s Mindset is rooted in the mind of Christ, obedience to God’s Word, and faith in His promises.")}
    ${kingdomBanner("set-1-holy-spirit-scene.webp", "Seek First the Kingdom", "Faith and purpose guided by the Holy Spirit.")}
    <section class="section container narrow"><div class="center-heading">${eyebrow("Our vision")}<h2>Know God’s Purpose. Walk by Faith. Finish the Race Set Before Us.</h2><p>Our vision is to see believers growing in Christ, walking by faith, and faithfully fulfilling God’s purpose for their lives.</p></div></section>
    ${missionScriptures()}
    ${scriptureSection("vision")}`,
  ministries:
    () => `${intro("Grow together", "Ministries", "Join us as we connect, serve, and grow together in faith at Open Door Church.")}
    ${kingdomBanner("set-2-spiritual-warfare.webp", "Faith in Action", "Growing together in Christ, serving one another in love, and applying the Word of God in our daily lives.")}
    <div class="refined-group ministry-directory">
    <section class="section container" aria-labelledby="ministries-overview">
      <div class="center-heading">${eyebrow("Serving with purpose")}<h2 id="ministries-overview">Growing and Serving in Christ</h2><p>Explore opportunities to connect, grow, and serve.</p></div>
      <div class="feature-grid">
        <article class="feature-card"><span class="feature-icon" aria-hidden="true">✦</span><h3>Worship Together</h3><p>Gather around worship and the teaching of God’s Word.</p>${link("visit", "Plan a Visit", "text-link")}</article>
        <article class="feature-card"><span class="feature-icon" aria-hidden="true">✧</span><h3>Grow in Faith</h3><p>Learn about the biblical beliefs and vision that guide our church.</p>${link("beliefs", "Explore Our Beliefs", "text-link")}</article>
        <article class="feature-card"><span class="feature-icon" aria-hidden="true">✺</span><h3>Get Connected</h3><p>Ask the church team about current groups and ways to serve.</p>${link("contact", "Ask About Ministries", "text-link")}</article>
      </div>
    </section>
    <section class="section section-muted"><div class="container editorial-cta"><div>${eyebrow("Ministry directory")}<h2>Ministry Details Coming Soon</h2><p>More information about ministry groups, meeting times, and ways to serve is coming soon.</p></div>${link("contact", "Contact Open Door", "button button-primary")}</div></section>
    </div>
    ${scriptureSection("ministries")}`,
  events:
    () => `${intro("Gather with us", "Events & Announcements", "Join us as we gather in worship, fellowship, prayer, and the teaching of God’s Word, encouraging one another as we grow in Christ.")}
    ${kingdomBanner("set-2-holy-spirit-scene.webp", "Gather in Faith", "A place to worship, connect, and encourage one another.")}
    <div class="refined-group event-directory">
    ${upcomingEventsSection({ showAllLink: false })}
    <section class="section section-muted"><div class="container editorial-cta"><div>${eyebrow("Visit us")}<h2>Worship With Us</h2><p>Find our location, explore the sanctuary, and check the service schedule before visiting.</p></div>${link("visit", "Plan Your Visit", "button button-primary")}</div></section>
    </div>
    ${scriptureSection("events")}`,
  sermons:
    () => `${intro("The Word", "Sermons & Media", "Explore worship services, biblical teaching, and messages that encourage spiritual growth and the practical application of God’s Word.")}
    <section class="section container split-section"><div class="section-photo">${image(IMAGES.hero, "A message being delivered at Open Door Church")}</div><div class="section-copy">${eyebrow("Worship & the Word")}<h2>Growing Through the Word</h2>
      <div class="refined-inline-cta">
        ${eyebrow("Official church Facebook")}
        <h3>Watch & Stay Connected</h3>
        <p>Find worship services and updates on our official Facebook page.</p>
        <a class="button button-primary" href="${FACEBOOK_URL}" target="_blank" rel="noopener noreferrer">Visit Our Official Facebook Page ↗</a>
      </div></div></section>
    ${scriptureSection("sermons")}`,
  visit:
    () => `${intro("You are welcome", "Plan Your Visit", "We look forward to welcoming you to Open Door Church. Join us as we worship God, grow in His Word, and fellowship with one another.")}
    <section class="section container split-section"><div class="section-photo">${image(IMAGES.exterior, "Front exterior and sign of Open Door Church")}</div><div class="section-copy">${eyebrow("Your first visit")}<h2>Find Your Way to Open Door</h2><p>See the church building before you arrive and explore our worship space below.</p><div class="info-list"><div><strong>Service times</strong><span><a href="#service-times-title">View our service schedule</a></span></div><div><strong>Church address</strong><span>${escapeHtml(CHURCH_ADDRESS)}</span></div><div><strong>Directions</strong><span>${directionsLinks()}</span></div></div></div></section>
    ${serviceTimesSection()}
    <div class="refined-group visit-information">
    ${visitSteps()}
    <section class="section section-muted"><div class="container center-heading">${eyebrow("Inside the church")}<h2>Welcome to Open Door</h2></div><div class="container photo-grid"><figure>${image(IMAGES.welcome, "Welcome area with seating")}<figcaption>Welcome area</figcaption></figure><figure>${image(IMAGES.sanctuary, "Sanctuary pews and central aisle")}<figcaption>Sanctuary</figcaption></figure><figure>${image(IMAGES.pulpit, "Church pulpit with a cross behind it")}<figcaption>Pulpit & worship area</figcaption></figure></div></section>
    ${visitFAQ()}
    </div>
    ${churchForm("visit")}
    ${scriptureSection("visit")}`,
  giving:
    () => `${intro("Worship through generosity", "Tithes & Giving", "Honoring God with our firstfruits and giving with willing hearts.")}
    ${kingdomBanner("set-2-cross-scene.webp", "A Heart of Generosity", "Giving is an expression of worship, obedience, gratitude, and trust in God. We give willingly and cheerfully, honoring Him with what He has entrusted to us.")}

    <section class="section container" aria-labelledby="giving-heading">
      <div class="center-heading">
        ${eyebrow("Giving at Open Door")}
        <h2 id="giving-heading">Tithes, Offerings & Generosity</h2>
        <p>Scripture teaches us to honor God with what He has entrusted to us. Explore these passages on tithes, firstfruits, and cheerful giving.</p>
      </div>
      <div class="giving-scripture-grid">
        <article class="giving-scripture-card">
          <span class="giving-verse-label">Tithes</span>
          <h3>Bring the Tithes</h3>
          <blockquote><p>“Bring ye all the tithes into the storehouse, that there may be meat in mine house, and prove me now herewith, saith the LORD of hosts, if I will not open you the windows of heaven, and pour you out a blessing, that there shall not be room enough to receive it.”</p></blockquote>
          <p class="giving-reference">Malachi 3:10 · KJV</p>
        </article>
        <article class="giving-scripture-card">
          <span class="giving-verse-label">Firstfruits</span>
          <h3>Honor the Lord</h3>
          <blockquote><p>“Honour the LORD with thy substance, and with the firstfruits of all thine increase:”</p></blockquote>
          <p class="giving-reference">Proverbs 3:9 · KJV</p>
        </article>
        <article class="giving-scripture-card">
          <span class="giving-verse-label">Cheerful Giving</span>
          <h3>Give From the Heart</h3>
          <blockquote><p>“Every man according as he purposeth in his heart, so let him give; not grudgingly, or of necessity: for God loveth a cheerful giver.”</p></blockquote>
          <p class="giving-reference">2 Corinthians 9:7 · KJV</p>
        </article>
      </div>
      <p class="giving-scripture-note">These passages include teachings on tithes and firstfruits in the Old Testament and willing generosity in the New Testament.</p>
    </section>

    <section class="section section-muted" aria-labelledby="tithely-heading">
      <div class="container editorial-cta">
        <div>
          ${eyebrow("Online giving")}
          <h2 id="tithely-heading">Tithely Giving — Coming Soon</h2>
          <p>Open Door Church plans to offer online giving through Tithely. The church's verified giving link will be added here when available. Online donations are not yet enabled on this website.</p>
          <p>For current giving instructions, please contact the church. Do not send payment card or banking details through email forms.</p>
          ${link("contact", "Ask About Giving", "text-link")}
        </div>
        <span class="coming-soon" aria-label="Online giving is not yet available">Online Giving Coming Soon</span>
      </div>
    </section>
    ${scriptureSection("giving")}`,
  contact:
    () => `${intro("Connect with us", "Contact Open Door", "We welcome your questions and prayer requests and look forward to connecting with you.")}
    <section class="section container"><div class="contact-grid"><article class="info-card"><h2>Visit</h2><p>${escapeHtml(CHURCH_ADDRESS)}<br>${directionsLinks()}</p>${link("visit", "Plan Your Visit", "text-link")}</article><article class="info-card"><h2>Email Us</h2><p>${emailLink()}</p></article><article class="info-card"><h2>Stay Connected</h2><p>Follow Open Door Church for worship services, announcements, and community updates.</p><a class="button button-primary" href="${FACEBOOK_URL}" target="_blank" rel="noopener noreferrer">Visit Our Official Facebook Page ↗</a></article></div></section>
    <div class="refined-group contact-forms contact-forms-stacked">
      ${churchForm("contact")}
      ${churchForm("prayer")}
    </div>
    ${scriptureSection("contact")}`,
};

function groupedNavigation(page) {
  const item = (id) => link(id, NAV.find(([key]) => key === id)[1], page === id ? "active" : "", page === id);
  const group = (label, ids) => `<details class="nav-group"><summary${ids.includes(page) ? ' class="active"' : ''}>${label}</summary><div class="nav-dropdown">${ids.map(item).join("")}</div></details>`;
  return item("home") + group("About", ["about", "pastor", "beliefs", "vision"]) + group("Connect", ["ministries", "events"]) + item("sermons") + item("contact") + link("visit", "Plan Your Visit", "nav-visit", page === "visit") + link("giving", "Giving", "nav-giving", page === "giving");
}

function header(page) {
  return `<div class="top-ribbon"><div class="container ribbon-inner"><span>Celebrating 100 years of faith • 1926–Present</span></div></div><header class="site-header"><div class="container header-inner">
    ${link("home", '<span class="brand-mark" aria-hidden="true">✦</span><span class="brand-name">Open Door <span>Church</span><small>EST. NOVEMBER 1926</small></span>', "brand")}
    <button class="menu-toggle" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="primary-nav"><span></span><span></span><span></span></button>
    <nav id="primary-nav" class="primary-nav" aria-label="Main navigation">${groupedNavigation(page)}</nav>
  </div></header>`;
}
function footer() {
  return `<footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <h2>Open Door Church</h2>
        <p>Rooted in Truth. Equipped to Win.</p>
        <p class="footer-small">Established November 1926</p>
      </div>
      <div>
        <h3>Visit</h3>
        <p>${escapeHtml(CHURCH_ADDRESS)}<br>${directionsLinks()}</p>
      </div>
      <div>
        <h3>Connect</h3>
        ${link("contact", "Contact")}
        ${emailLink()}
        <a href="${FACEBOOK_URL}" target="_blank" rel="noopener noreferrer" aria-label="Open Door Church official Facebook page">Facebook ↗</a>
        ${link("giving", "Giving")}
      </div>
    </div>
    <div class="container footer-bottom">
      <span>© ${new Date().getFullYear()} Open Door Church. All rights reserved.</span>
      <a href="#main" class="back-to-top">Back to top ↑</a>
    </div>
  </footer>`;
}
