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
  ["leadership", "Our Leadership"],
  ["beliefs", "What We Believe"],
  ["vision", "Vision & Mission"],
  ["ministries", "Ministries"],
  ["events", "Events"],
  ["sermons", "Sermons"],
  ["visit", "Plan Your Visit"],
  ["giving", "Giving"],
  ["contact", "Contact"],
  ["word", "Explore the Word"],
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
const FACEBOOK_URL = SITE_CONTENT.CHURCH.facebookUrl;
const CHURCH_PHONE = SITE_CONTENT.CHURCH.phone || "";
const GIVING_URL = SITE_CONTENT.CHURCH.givingUrl || "";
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
          ${showAllLink ? link("events", "View all events", "inline-reading-link") : ""}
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
              <a class="text-link" href="${escapeHtml(FACEBOOK_URL)}" target="_blank" rel="noopener noreferrer">Church announcements on Facebook ↗</a>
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
      "Set your affection on things above, and let faith and eternal hope shape how you see life.",
    verse: "Colossians 3:1–2, Hebrews 11:1",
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
  `<section class="section container faq-layout" aria-labelledby="faq-title"><div>${eyebrow("Good to know")}<h2 id="faq-title">First Visit Questions</h2><p>We want your visit to feel comfortable and straightforward.</p></div><div class="faq-list"><article class="faq-answer"><h3>Where is Open Door Church located?</h3><p>Open Door Church is at ${escapeHtml(CHURCH_ADDRESS)}<br>${directionsLinks()}</p></article><article class="faq-answer"><h3>What time are services?</h3><p>${groupedServices().map(([day, services]) => `<strong>${escapeScheduleText(day)}:</strong> ${services.map(service => `${escapeScheduleText(service.name)} at ${service.time ? escapeScheduleText(service.time) : "a time to be announced"}`).join(", ")}`).join("<br>")}.</p></article><article class="faq-answer"><h3>What will I find inside?</h3><p>Take a look at the welcome area and sanctuary photos on this page to become familiar with the space.</p></article><article class="faq-answer"><h3>How can I contact the church?</h3><p>Email ${emailLink()} or visit our ${link("contact", "Contact page")}.</p></article></div></section>`;
// Accessible, reusable forms for contact, first-time visitors, and prayer requests.
function churchForm(type) {
  const configurations = {
    contact: {
      heading: "How May We Serve You?",
      description: "Ask general or first-time visitor questions, seek biblical understanding, request prayer or connect with the church team.",
      topic: true,
    },
    visit: {
      heading: "Planning Your Visit?",
      description: "We would love to welcome you.",
      date: true,
      guests: true,
    },
    prayer: {
      heading: "Let Us Stand With You in Prayer",
      description:
        "Share what is on your heart. Please avoid including medical or other highly sensitive details.",
    },
  };
  const configuration = configurations[type];
  const isPrayer = type === "prayer";
  const nameField = isPrayer ? "Your name (optional)" : "Your name (required)";
  const required = isPrayer ? "" : "required";

  return `
    <section class="section form-section" aria-labelledby="${type}-form-title">
      <div class="container form-layout">
        <div class="form-intro">
          ${eyebrow("Connect with Open Door")}
          <h2 id="${type}-form-title">${configuration.heading}</h2>
          <p>${configuration.description}</p>
          <p class="form-privacy-note">Your email app will open with your message ready to send. Press Send to deliver it. Please avoid highly sensitive information. This form is not monitored for emergencies.</p>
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
              <label for="${type}-email">Email address (required)</label>
              <input id="${type}-email" name="email" type="email" maxlength="254" autocomplete="email" required>
            </div>
          </div>
          <div class="form-field">
            <label for="${type}-method">Preferred contact method (optional)</label><select id="${type}-method" name="method"><option value="email">Email</option><option value="phone">Phone</option><option value="either">Either</option></select>
            <label for="${type}-phone">Phone number (optional)</label>
            <input id="${type}-phone" name="phone" type="tel" maxlength="30" autocomplete="tel">
          </div>
          ${
            configuration.topic
              ? `
            <div class="form-field">
              <label for="${type}-category">How can we help you? (required)</label>
              <select id="${type}-category" name="category" required><option value="">Select a category</option>${SITE_CONTENT.CONTACT_TOPICS.map((g,i)=>`<option value="${i}">${escapeHtml(g.category)}</option>`).join("")}</select>
              <label for="${type}-topic">Select a topic (required)</label>
              <select id="${type}-topic" name="topic" required><option value="">Select a topic</option>${SITE_CONTENT.CONTACT_TOPICS.map(g=>`<optgroup label="${escapeHtml(g.category)}">${g.topics.map(t=>`<option value="${escapeHtml(t.id)}">${escapeHtml(t.label)}</option>`).join("")}</optgroup>`).join("")}</select>
            </div>
            <div class="form-field">
              <label for="${type}-subject">Subject</label>
              <input id="${type}-subject" name="subject" type="text" maxlength="120">
            </div>`
              : ""
          }
          ${isPrayer ? `
            <div class="form-field">
              <label for="prayer-topic">Prayer topic</label>
              <select id="prayer-topic" name="topic">
                <option value="prayer">General Prayer Request</option>
                <option value="holy-spirit">Receiving the Holy Spirit</option>
                <option value="baptism">Water Baptism</option>
                <option value="tongues">Speaking in Tongues</option>
                <option value="deliverance">Deliverance</option><option value="healing">Divine Healing</option>
              </select>
            </div>` : ""}
          ${
            (configuration.date || type === "contact")
              ? `
            <div class="form-row visit-extra" ${type === "contact" ? "hidden" : ""}>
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
            ${type === "contact" ? '<p class="form-privacy-note">Share your question and the guidance you are seeking. Please avoid including highly sensitive personal information.</p>' : ""}
            <label for="${type}-message">${isPrayer ? "Prayer request" : type === "contact" ? "Your question or message" : "Additional questions (optional)"}</label>
            <textarea id="${type}-message" name="message" ${type === "contact" ? 'placeholder="What would you like to ask or understand?"' : ""} rows="6" minlength="5" maxlength="4000" ${type === "visit" ? "" : "required"}></textarea>
          </div>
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

const GALLERY_MEANING = {
  "throne-room": [
    "The holiness and sovereign reign of God (Revelation 4:8–11).",
    "nature-of-god"
  ],
  "holy-spirit": [
    "The Spirit of truth guides believers and glorifies Christ (John 16:13–14).",
    "holy-spirit"
  ],
  "living-word": [
    "God’s Word discerns the thoughts and intentions of the heart.",
    "renewing"
  ],
  "spiritual-warfare": [
    "Stand in the Lord’s strength with the whole armour of God.",
    "warfare"
  ],
  "kingdom-gates": [
    "Seek God’s kingdom and righteousness first.",
    "kingdom-of-god"
  ],
  "kingdom-authority": [
    "Christ’s authority calls us to discipleship.",
    "kingdom-authority"
  ],
  "cross": [
    "Redemption through Christ’s blood (Ephesians 1:7).",
    "gospel"
  ],
  "worship": [
    "Worship the Father in spirit and in truth (John 4:23–24).",
    "love-of-god"
  ]
};
function galleryDescription(text) {
  return escapeHtml(text).replace(/\((Ephesians 1:7|John 4:23–24)\)/g, (_, reference) => `(${bibleReferenceLinks(reference)})`);
}
function kingdomGallery() {
  return `
    <section class="section kingdom-gallery" aria-labelledby="kingdom-gallery-title">
      <div class="container">
        <div class="kingdom-heading">
          ${eyebrow("Kingdom of Heaven • Scripture-inspired")}
          <h2 id="kingdom-gallery-title">The Majesty of God’s Kingdom</h2><p>These illustrations are inspired by Scripture. They are artistic interpretations, not literal records of heaven or new revelation.</p>
        </div>
        <div class="kingdom-art-grid">
          ${kingdomScenes
            .filter((scene) => scene.set === 1 || scene.homeGallery === true)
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
                <strong>${GALLERY_MEANING[scene.slug] ? `<a class="inline-reading-link gallery-study-title" href="${SITE_BASE}/word/#${GALLERY_MEANING[scene.slug][1]}">${escapeHtml(scene.title)}</a>` : escapeHtml(scene.title)}</strong>
                <small>${bibleReferenceLinks(scene.verse)}</small>
                ${GALLERY_MEANING[scene.slug] ? `<p>${galleryDescription(GALLERY_MEANING[scene.slug][0])}</p>` : ""}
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

const PAGE_FOCUS = {
  "home": [
    "Christ in You, the Hope of Glory",
    "Colossians 1:24–29",
    "Paul describes the mystery now revealed among the Gentiles: Christ in you, the hope of glory. His aim is to present every person mature in Christ.",
    "mystery",
    "deep-things"
  ],
  "about": [
    "Declaring the Works of the Lord",
    "Psalm 78:4–7",
    "The psalm calls God’s people to pass His works to the next generation so they may set their hope in Him.",
    "abiding",
    "history"
  ],
  "leadership": [
    "Shepherding the Flock of God",
    "1 Peter 5:2–4",
    "Peter calls elders to shepherd willingly and lead by example under Christ, the chief Shepherd.",
    "fruit",
    "pastoral"
  ],
  "beliefs": [
    "Established in the Truth",
    "Colossians 2:2–3",
    "Paul points to Christ as the One in whom the treasures of wisdom and knowledge are hidden.",
    "jesus-christ",
    "biblical-understanding"
  ],
  "vision": [
    "Filled With the Knowledge of His Will",
    "Colossians 1:9–10",
    "Paul prays for spiritual wisdom that leads to a worthy walk and fruitful service.",
    "renewing",
    "gods-will"
  ],
  "ministries": [
    "For the Edifying of the Body of Christ",
    "Ephesians 4:11–16",
    "Christ gives ministries to equip the saints and build up the body toward maturity in love.",
    "gifts",
    "ministry"
  ],
  "events": [
    "Continuing in Fellowship, the Word and Prayer",
    "Acts 2:42",
    "The early believers devoted themselves to the apostles’ teaching, fellowship, breaking bread and prayer.",
    "abiding",
    "events"
  ],
  "sermons": [
    "Hearing the Word and Bringing Forth Fruit",
    "Matthew 13:11–23",
    "In the parable of the sower, Jesus describes different responses to the word of the kingdom. The good ground represents hearing, understanding and bearing fruit.",
    "mystery",
    "biblical-understanding"
  ],
  "visit": [
    "Receiving One Another in Christ",
    "Romans 15:7",
    "Paul calls believers to receive one another as Christ received them, to the glory of God.",
    "abiding",
    "first-visit"
  ],
  "giving": [
    "Honour the Lord With Thy Substance",
    "Proverbs 3:9–10, 2 Corinthians 9:7–8",
    "Proverbs calls God’s people to honour Him with their substance, and Paul encourages willing generosity, not giving under pressure or for guaranteed gain.",
    "fruit",
    "giving"
  ],
  "contact": [
    "Bearing One Another’s Burdens",
    "Galatians 6:1–2, James 1:5",
    "Paul urges believers to restore others gently and bear one another’s burdens, and James encourages those facing trials to ask God for wisdom.",
    "discernment",
    "general"
  ]
};
// Blue Letter Bible KJV passage links, including abbreviated continuation references.
function bibleReferenceLinks(references) {
  const books = {Isaiah:"isa", Exodus:"exo", Colossians:"col", Ephesians:"eph", "2 Corinthians":"2co", Romans:"rom", Acts:"act", John:"jhn", Galatians:"gal", Luke:"luk", "1 Corinthians":"1co", James:"jas", "1 John":"1jo", Matthew:"mat", Philippians:"phl", Hebrews:"heb", "1 Peter":"1pe", "1 Thessalonians":"1th", Psalm:"psa", Proverbs:"pro", Revelation:"rev", Genesis:"gen", Jeremiah:"jer", "2 Peter":"2pe", "2 Timothy":"2ti", "1 Timothy":"1ti", Jude:"jud", "2 John":"2jo", "3 John":"3jo", Micah:"mic", Deuteronomy:"deu", Mark:"mar"};
  let book = "", chapter = "";
  const links = String(references).replaceAll("–", "-").split(/[;,]/).map(part => {
    const ref = part.trim();
    const full = ref.match(/^((?:[1-3] )?[A-Za-z]+) (\d+)(?::(\d+(?:-\d+)?))?$/);
    const continuation = ref.match(/^(\d+):(\d+(?:-\d+)?)$/);
    let verse = "", label = ref;
    if (full) { [, book, chapter, verse = ""] = full; label = `${book} ${chapter}${verse ? ":" + verse : ""}`; }
    else if (continuation && book) { [, chapter, verse] = continuation; label = `${book} ${chapter}:${verse}`; }
    else if (/^\d+(?:-\d+)?$/.test(ref) && book && chapter) { verse = ref; label = `${book} ${chapter}:${verse}`; }
    const url = books[book] && label.startsWith(book + " ") ? `https://www.blueletterbible.org/kjv/${books[book]}/${chapter}/${verse ? verse + "/" : ""}` : `https://www.blueletterbible.org/search/search.cfm?Criteria=${encodeURIComponent(label)}&t=KJV`;
    return `<a class="inline-reading-link bible-reference-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" title="Read in Blue Letter Bible (KJV, opens in a new tab)">${escapeHtml(label.replaceAll("-", "–"))}<span class="visually-hidden"> (Blue Letter Bible, KJV, new tab)</span></a>`;
  });
  return links.join(", ");
}

function bibleLinks(references) {
  return `<p class="bible-reading">Read in Blue Letter Bible (KJV): ${bibleReferenceLinks(references)}</p>`;
}

function scriptureSection(page) {
  const focus = PAGE_FOCUS[page];
  const verses = scriptureFoundations[page] || [];
  if (!verses.length) return "";
  return `
    <section class="section scripture-foundation-section" aria-labelledby="scripture-${page}-title">
      <div class="container">
        <div class="center-heading">
          ${eyebrow("Our Foundation Is Jesus Christ · 1 Corinthians 3:11")}
          <h2 id="scripture-${page}-title"><a class="inline-reading-link" href="${SITE_BASE}/word/#${focus[3]}">${escapeHtml(focus[0])}</a></h2>
          <p class="scripture-reference">${bibleReferenceLinks(focus[1])} · Context</p><p>${escapeHtml(focus[2])}</p>
          
        </div>
        ${kingdomPageArtwork(page)}
        <div class="scripture-foundation-grid">
          ${verses
            .map(
              ([reference, quotation, explanation]) => `
            <article class="scripture-foundation-card">
              <p class="scripture-reference">${bibleReferenceLinks(reference)} · ${quotation ? "KJV" : "Scripture summary"}</p>
              ${quotation ? `<blockquote><p>${escapeHtml(quotation)}</p></blockquote>` : ""}
              <p>${escapeHtml(explanation)}</p>
            </article>
          `,
            )
            .join("")}
        </div>
        <div class="teaching-actions"><a class="button button-outline question-button" href="${SITE_BASE}/contact/?topic=${focus[4]}#contact-form-title">Ask a Question</a></div>
      </div>
    </section>
  `;
}

// The same four principles appear on Home; Vision adds the biblical applications.
function missionScriptures() {
  const applications = [
    ["Colossians 3:1–2", "Paul calls those risen with Christ to seek the things above, setting their affection on things above rather than earthly things."],
    ["Exodus 35:31–32, Colossians 3:23", "God equips people with skill for service, and Paul calls believers to work wholeheartedly for the Lord."],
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
        <h3 id="mission-scripture-title">Becoming Doers of the Word</h3>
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
              <span class="verse">${bibleReferenceLinks(principle.verse)}</span>
              <div class="harmony-application">
                <p class="scripture-reference">${bibleReferenceLinks(reference)} · Biblical application</p>
                <p>${description}</p>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

// Public leadership data contains approved profiles only. Never store private drafts here.
function leadershipPhoto(profile) {
  const path = String(profile.photo || "").replace(/^\//, "");
  if (!/^assets\/images\/[A-Za-z0-9_./-]+\.(webp|jpg|jpeg|png)$/i.test(path) || path.split("/").includes("..")) return "";
  return `<figure class="section-photo leadership-portrait">${image(`${SITE_BASE}/${escapeHtml(path)}`, `Portrait of ${escapeHtml(profile.name)}`)}</figure>`;
}
function leadershipDetails(profile) {
  return `<div class="leadership-details">${profile.ministry ? `<p><strong>Area of service:</strong> ${escapeHtml(profile.ministry)}</p>` : ""}${profile.serviceSince ? `<p><strong>Serving since:</strong> ${escapeHtml(profile.serviceSince)}</p>` : ""}${profile.responsibilities ? `<p>${escapeHtml(profile.responsibilities)}</p>` : ""}</div>`;
}
function leadershipCard(person) {
  return `<article class="leadership-member">${leadershipPhoto(person) || '<div class="leader-no-photo" aria-hidden="true"><svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" stroke-width="2"><circle cx="32" cy="22" r="12"/><path d="M12 56v-4c0-12 9-20 20-20s20 8 20 20v4"/></svg></div>'}<div class="leader-card-copy"><h4>${escapeHtml(person.name)}</h4><p class="leadership-role">${escapeHtml(person.title)}</p>${leadershipDetails(person)}${person.scripture ? `<p class="verse">${bibleReferenceLinks(person.scripture)}</p>` : ""}${person.biography?.some(p=>p.trim()) ? `<div class="leader-biography">${profileParagraphs(person.biography)}</div>` : ""}</div></article>`;
}
function profileParagraphs(paragraphs) {
  return (Array.isArray(paragraphs) ? paragraphs : []).filter(p => typeof p === "string" && p.trim()).map(p => `<p>${escapeHtml(p)}</p>`).join("");
}
function leadershipProfiles() {
  const { pastor, team } = SITE_CONTENT.LEADERSHIP;
  const hasPastor = Boolean(pastor.name?.trim());
  const portrait = hasPastor ? leadershipPhoto(pastor) : "";
  const leaders = team.filter(person => person.name?.trim() && person.title?.trim());
  const story = hasPastor ? profileParagraphs(pastor.biography) : "";
  const groups = new Map();
  for (const person of leaders) { const group = person.group?.trim() || "Leadership Team"; if (!groups.has(group)) groups.set(group, []); groups.get(group).push(person); }
  const journey = hasPastor ? (pastor.journey || []).filter(item => item.title?.trim() && item.description?.trim()) : [];
  return `
    <section class="section container pastor-profile leadership-feature${portrait ? " split-section" : " narrow"}" aria-labelledby="pastor-story-title">
      ${portrait}
      <div class="section-copy">
        ${eyebrow("Our leader")}
        <h2 id="pastor-story-title">${hasPastor ? escapeHtml(pastor.name) : "Our Pastor"}</h2>
        ${hasPastor ? `<p class="leadership-role">${escapeHtml(pastor.title || "Pastor")}</p>` : ""}
        ${story || (hasPastor ? "" : "<p>Our pastor’s approved profile will be shared when available. In the meantime, you are welcome to contact the church.</p>")}
        ${hasPastor ? leadershipDetails(pastor) : ""}
        ${hasPastor && pastor.scripture ? `<p class="verse">${bibleReferenceLinks(pastor.scripture)}</p>` : ""}
        <div class="pastor-actions actions">
          <p>Watch our ${link("sermons", "worship services", "inline-reading-link")} to learn more about Open Door.</p>
          <a class="button button-outline" href="${SITE_BASE}/contact/?topic=pastoral#contact-form-title">Request Pastoral Guidance</a>
        </div>
      </div>
    </section>
    ${journey.length || (hasPastor && pastor.vision) ? `
      <section class="section section-muted leadership-journey" aria-labelledby="journey-title">
        <div class="container center-heading"><h2 id="journey-title">A Journey of Faith & Service</h2></div>
        <div class="container leadership-journey-grid">
          ${journey.map(item => `<article><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.description)}</p></article>`).join("")}
          ${pastor.vision ? `<article><h3>A Vision for God’s People</h3><p>${escapeHtml(pastor.vision)}</p></article>` : ""}
        </div>
      </section>` : ""}
    ${hasPastor && /^https:\/\//i.test(pastor.videoUrl || "") ? `
      <section class="section container narrow leadership-video" aria-labelledby="leadership-video-title">
        <h2 id="leadership-video-title">Meet Our Pastor</h2>
        <a class="inline-reading-link" href="${escapeHtml(pastor.videoUrl)}" target="_blank" rel="noopener noreferrer">Watch the documentary</a>
      </section>` : ""}
    <section class="section section-muted leadership-team" aria-labelledby="leadership-team-title">
      <div class="container center-heading">${eyebrow("Serving one another in love")}<h2 id="leadership-team-title">Our Leadership Team</h2><p>Christ calls His people to serve one another and build up the body in love.</p></div>
      ${leaders.length ? `<div class="container leadership-directory">${Array.from(groups, ([group, people])=>`<section class="leadership-group"><h3>${escapeHtml(group)}</h3><div class="leadership-team-grid">${people.map(leadershipCard).join("")}</div></section>`).join("")}</div>` : `<div class="container narrow center-heading"><p>Approved leadership profiles will be added as they become available. Contact the church to learn more about leadership and ministries.</p>${link("ministries", "Explore Ministries", "inline-reading-link")}</div>`}
    </section>
    <section class="section container leadership-service" aria-labelledby="leadership-service-title"><div class="center-heading">${eyebrow("Christ our example")}<h2 id="leadership-service-title">Called to Serve, Not to Be Served</h2><blockquote class="study-excerpt"><p>“For even the Son of man came not to be ministered unto, but to minister, and to give his life a ransom for many.”</p><cite>${bibleReferenceLinks("Mark 10:45")} · KJV</cite></blockquote><p>Jesus teaches servant leadership. Peter calls elders to care for God’s flock willingly and lead by example under the chief Shepherd (1 Peter 5:2–4).</p></div><div class="feature-grid leadership-service-grid"><article class="feature-card"><h3>Pastoral Guidance</h3><p>Connect with the church for biblical questions, prayer and pastoral care.</p><a class="button button-outline" href="${SITE_BASE}/contact/?topic=pastoral#contact-form-title">Request Guidance</a></article><article class="feature-card"><h3>Ministries & Service</h3><p>Learn about opportunities to serve the body of Christ.</p>${link("ministries","Explore Ministries","inline-reading-link")}</article><article class="feature-card"><h3>Prayer & Encouragement</h3><p>Share a prayer request with the church.</p><a class="button button-outline" href="${SITE_BASE}/contact/#prayer-form-title">Request Prayer</a></article></div></section>
  `;
}
function ministryDirectory() {
  const ministries = SITE_CONTENT.MINISTRIES;
  if (!ministries.length) return `<section class="section section-muted"><div class="container editorial-cta"><div>${eyebrow("Ministry directory")}<h2>Ministry Details Coming Soon</h2><p>More information about ministry groups, meeting times, and ways to serve is coming soon. Please ${link("contact", "contact Open Door", "inline-reading-link")} with questions.</p></div></div></section>`;
  return `<section class="section section-muted" aria-labelledby="ministry-directory-title"><div class="container center-heading"><h2 id="ministry-directory-title">Ministry Directory</h2></div><div class="container feature-grid">${ministries.map(m => `<article class="feature-card"><h3>${escapeHtml(m.name)}</h3><p>${escapeHtml(m.description)}</p>${m.leader ? `<p>Leader: ${escapeHtml(m.leader)}</p>` : ""}${m.meeting ? `<p>${escapeHtml(m.meeting)}</p>` : ""}</article>`).join("")}</div></section>`;
}

function editableIntro(page) {
  const copy = SITE_CONTENT.PAGE_COPY[page];
  const focus = PAGE_FOCUS[page];
  const sections = {
    about: [["Our history", "history-story"], ["Scripture & reflection", "scripture-about-title"]],
    leadership: [["Our leadership", "pastor-story-title"], ["Biblical leadership", "scripture-leadership-title"]],
    beliefs: [["What we believe", "belief-statements"], ["Baptism & the Spirit", "baptism-holy-spirit-title"], ["Deliverance", "deliverance"]],
    vision: [["Our mission", "mission-scripture-title"], ["Seven Biblical Foundations", "spiritual-journey-title"]],
    ministries: [["Ways to connect", "ministries-overview"], ["Spiritual gifts & service", "scripture-ministries-title"]],
    events: [["Upcoming events", "upcoming-events-title"], ["Fellowship", "scripture-events-title"]],
    sermons: [["Watch services", "sermons-media"], ["Scripture & reflection", "scripture-sermons-title"]],
    visit: [["Service times", "service-times-title"], ["What to expect", "visit-steps-title"], ["First visit questions", "faq-title"], ["Plan a visit", "visit-form-title"]],
    giving: [["Biblical giving", "giving-heading"], ["Online giving", "tithely-heading"]],
    contact: [["Ask a question", "contact-form-title"], ["Request prayer", "prayer-form-title"]],
    word: [["Browse all studies", "study-title"], ["Deeper understanding", "deeper-understanding"]],
  }[page] || [];
  return `<div class="page-intro container royal-intro">${eyebrow(escapeHtml(copy.eyebrow))}<h1>${escapeHtml(copy.heading)}</h1><p class="lead">${escapeHtml(copy.description)}</p>${focus ? `<p class="intro-scripture"><span>Scripture focus</span> ${bibleReferenceLinks(focus[1])}</p>` : `<p class="intro-scripture"><span>Scripture focus</span> ${bibleReferenceLinks("1 Corinthians 2:10–16")}</p>`}${sections.length && ["contact","visit","word"].includes(page) ? `<nav class="page-jump-links" aria-label="On this page">${sections.map(([label,id])=>`<a class="inline-reading-link" href="#${id}">${label}</a>`).join("")}</nav>` : ""}</div>`;
}

function spiritualTeaching() {
  const teaching = SITE_CONTENT.SPIRITUAL_TEACHING;
  const topics = [
    ["waterBaptism", "water-baptism", "baptism"],
    ["holySpirit", "receiving-the-holy-spirit", "holy-spirit"],
    ["tongues", "speaking-in-tongues", "tongues"],
  ];
  return `
    <section class="section scripture-foundation-section spiritual-teaching" id="baptism-holy-spirit" aria-labelledby="baptism-holy-spirit-title">
      <div class="container">
        <div class="center-heading">
          ${eyebrow("Foundations of faith")}
          <h2 id="baptism-holy-spirit-title">${escapeHtml(teaching.heading)}</h2>
          <p>${escapeHtml(teaching.introduction)}</p>
        </div>
        <blockquote class="teaching-verse">
          <p>Then Peter said unto them, Repent, and be baptized every one of you in the name of Jesus Christ for the remission of sins, and ye shall receive the gift of the Holy Ghost.</p>
          <cite>${bibleReferenceLinks("Acts 2:38")} · KJV</cite>
        </blockquote>
        <div class="scripture-foundation-grid">
          ${topics.map(([key, id, contactTopic], i) => {
            const item = teaching[key];
            return `<article class="scripture-foundation-card" id="${id}" aria-labelledby="${id}-title">
              <p class="scripture-reference">0${i + 1} · Biblical teaching</p>
              <h3 id="${id}-title"><a class="inline-reading-link" href="${SITE_BASE}/word/#${contactTopic}">${escapeHtml(item.heading)}</a></h3>
              <p><strong>${escapeHtml(item.subtitle)}</strong></p>
              <p>${escapeHtml(item.description)}</p>
              <p class="scripture-reference teaching-references">${bibleReferenceLinks(item.references)}</p>
              <p class="study-question">Have questions? <a class="inline-reading-link" href="${SITE_BASE}/contact/?topic=${contactTopic}#contact-form-title" aria-label="Ask a question about ${escapeHtml(item.heading)}">Ask about ${escapeHtml(item.heading)}</a>.</p>
            </article>`;
          }).join("")}
        </div>
        <article class="scripture-foundation-card deliverance-feature" id="deliverance"><h3><a class="inline-reading-link" href="${SITE_BASE}/word/#deliverance">Deliverance</a> and <a class="inline-reading-link" href="${SITE_BASE}/word/#warfare">Spiritual Warfare</a></h3><p>Through Christ we receive redemption and freedom from darkness. Stand in His strength through prayer, truth and faith, seeking wise guidance without fear.</p><p class="verse">${bibleReferenceLinks("Colossians 1:13–14, Ephesians 6:10–18")}</p><div class="teaching-actions"><a class="button button-outline question-button" href="${SITE_BASE}/contact/?topic=deliverance#contact-form-title">Ask a Question</a></div></article>
        <div class="teaching-actions">
          <a class="button button-primary" href="${SITE_BASE}/contact/?topic=baptism&amp;intent=request#contact-form-title">Request Water Baptism</a>
          <a class="button button-outline" href="${SITE_BASE}/contact/?prayerTopic=holy-spirit#prayer-form-title">Request Prayer for the Holy Spirit</a>
          <a class="teaching-return" href="${SITE_BASE}/vision/#spiritual-journey-title">Explore the Seven Biblical Foundations</a>
        </div>
      </div>
    </section>`;
}

function spiritualJourney() {
  const studyIds = ["gospel", "baptism", "holy-spirit", "renewing", "discernment", "resurrection", "abiding"];
  const verses = [
    ["Mark 1:15", "repent ye, and believe the gospel."],
    ["Romans 6:4", "even so we also should walk in newness of life."],
    ["Acts 2:38", "and ye shall receive the gift of the Holy Ghost."],
    ["Romans 12:2", "but be ye transformed by the renewing of your mind"],
    ["1 Corinthians 2:10", "for the Spirit searcheth all things, yea, the deep things of God."],
    ["Hebrews 12:2", "Looking unto Jesus the author and finisher of our faith;"],
    ["John 15:4", "Abide in me, and I in you."]
  ];
  const reflections = ["How am I responding to the gospel of Jesus Christ?", "What does walking in newness of life mean for me?", "How can I seek God’s guidance and walk in the Spirit?", "What thoughts and habits need to be brought into agreement with Scripture?", "How does this passage point me to God’s wisdom in Christ?", "What weight and sin can I lay aside as I look unto Jesus?", "How can I remain faithful and bear fruit in Christ?"];
  return `<section class="section section-muted spiritual-journey" aria-labelledby="spiritual-journey-title">
    <div class="container center-heading">${eyebrow("Growing in Christ")}<h2 id="spiritual-journey-title">Seven Biblical Foundations for Spiritual Growth</h2><p>A biblical journey of faith, spiritual transformation, maturity and steadfastness in Christ. These foundations point to Scripture, and they are not a checklist that earns salvation or measures spiritual standing.</p><blockquote class="journey-anchor">“For other foundation can no man lay than that is laid, which is Jesus Christ.” <cite>${bibleReferenceLinks("1 Corinthians 3:11")} · KJV</cite></blockquote></div>
    <ol class="container spiritual-journey-list">${SITE_CONTENT.BIBLICAL_THEMES.map((theme, index) => `<li><div><h3><a class="inline-reading-link" href="${SITE_BASE}/word/#${studyIds[index]}">${escapeHtml(theme.title)}</a></h3><blockquote class="foundation-verse">“${escapeHtml(verses[index][1])}”<cite>${bibleReferenceLinks(verses[index][0])} · KJV · Excerpt</cite></blockquote><p>${escapeHtml(theme.description)}</p>${index === 5 ? "<p>Hebrews also calls believers to lay aside every weight and the sin that so easily besets them.</p>" : ""}<p class="verse">${bibleReferenceLinks(theme.reference)}</p><p class="foundation-reflection"><strong>Reflect:</strong> ${escapeHtml(reflections[index] || "How can I put this truth into practice?")}</p>${theme.title === "Be Baptized" ? `<a class="text-link" href="${SITE_BASE}/beliefs/#water-baptism">Learn about water baptism</a>` : theme.title === "Receive the Holy Spirit" ? `<a class="text-link" href="${SITE_BASE}/beliefs/#receiving-the-holy-spirit">Learn about receiving the Holy Spirit and speaking in tongues</a>` : ""}</div></li>`).join("")}</ol>
  </section>`;
}

const STUDY_GROUPS = [
  ["knowing-god", "Knowing God", "John 17:3", ["gospel", "nature-of-god", "jesus-christ", "salvation", "new-birth", "eternal-life", "resurrection", "return-of-christ"]],
  ["walking-spirit", "Walking in the Spirit", "Galatians 5:25", ["baptism", "holy-spirit", "tongues", "gifts", "prayer-fasting"]],
  ["freedom-transformation", "Freedom and Transformation", "Romans 12:2", ["deliverance", "healing", "warfare", "renewing", "sanctification", "holiness", "forgiveness", "temptation"]],
  ["deeper-understanding", "The Deep Things of God", "1 Corinthians 2:10", ["discernment", "mystery", "fullness", "mind-of-christ", "inner-man", "image-of-christ", "glory-of-god", "gods-will"]],
  ["kingdom-living", "Living in the Kingdom", "John 15:5", ["kingdom-authority", "kingdom-of-god", "fruit", "abiding", "love-of-god", "lords-supper", "unity-spirit"]],
];
function studyGroups() {
  const all = SITE_CONTENT.WORD_STUDIES;
  const assigned = new Set(STUDY_GROUPS.flatMap(g => g[3]));
  const groups = STUDY_GROUPS.map(([id, title, verse, ids]) => ({id, title, verse, studies: ids.map(key => all.find(t => t.id === key)).filter(Boolean)}));
  const extra = all.filter(t => !assigned.has(t.id));
  if (extra.length) groups.push({id: "further-studies", title: "Further Studies", verse: "", studies: extra});
  return groups.filter(g => g.studies.length);
}
function journeyPractice() {
  const practices = [
    ["Read", "Read the passage in its context.", "Acts 17:11"],
    ["Understand", "Consider what the passage teaches about God and Christ.", "Colossians 2:2–3"],
    ["Reflect", "Examine your response to the Word.", "James 1:23–25"],
    ["Pray", "Ask God for wisdom and guidance.", "James 1:5"],
    ["Apply", "Put what Scripture teaches into practice.", "James 1:22"],
    ["Continue", "Abide in Christ and encourage one another.", "John 15:4–5, Hebrews 10:24–25"],
  ];
  return `<section class="section container journey-practice" aria-labelledby="journey-practice-title"><div class="center-heading">${eyebrow("From hearing to living the Word")}<h2 id="journey-practice-title">A Way to Study Scripture</h2><p>These are suggested study practices, not requirements for salvation. Return to the Scriptures, seek God's wisdom and grow alongside other believers.</p></div><div class="journey-practice-grid">${practices.map(([title, description, verse]) => `<article><h3>${title}</h3><p>${description}</p><p class="verse">${bibleReferenceLinks(verse)}</p></article>`).join("")}</div></section>`;
}
function studyContactTopic(id, topicFor) {
  const map = {gospel:"salvation", sanctification:"holiness", "mind-of-christ":"deep-things", "inner-man":"deep-things", "image-of-christ":"discipleship", "love-of-god":"discipleship", "glory-of-god":"deep-things", forgiveness:"biblical-understanding", temptation:"discipleship", "return-of-christ":"resurrection", "unity-spirit":"discipleship"};
  const topic = map[id] || topicFor[id] || id;
  return SITE_CONTENT.CONTACT_TOPICS.some(g=>g.topics.some(t=>t.id===topic)) ? topic : "biblical-understanding";
}
function gospelInvitation() {
  return `<section class="section container gospel-invitation" aria-labelledby="gospel-title"><div class="center-heading">${eyebrow("The Gospel of Jesus Christ")}<h2 id="gospel-title">Christ Died for Our Sins and Rose Again</h2><blockquote class="study-excerpt"><p>“Christ died for our sins according to the scriptures;”</p><cite>${bibleReferenceLinks("1 Corinthians 15:3")} · KJV · Excerpt</cite></blockquote><p>Paul reminds believers of the gospel: Christ died for our sins, was buried and rose again the third day according to the Scriptures. Our hope rests in Jesus Christ, not our own achievements. <a class="inline-reading-link" href="${SITE_BASE}/word/#gospel">Read the gospel</a>, respond in repentance and faith, and continue learning what it means to follow Him.</p><div class="actions"><a class="inline-reading-link" href="${SITE_BASE}/contact/?topic=salvation#contact-form-title">Ask about salvation</a></div></div></section>`;
}
function wordLibrary() {
  const topicFor = {"nature-of-god":"biblical-understanding","jesus-christ":"salvation",mystery:"deep-things",fullness:"deep-things",fruit:"discipleship","kingdom-authority":"gods-will",abiding:"discipleship","eternal-life":"salvation"};
  return `${editableIntro("word")}
    <section class="section container center-heading deep-word-invitation"><h2>The Deep Things of God</h2><blockquote>“But God hath revealed them unto us by his Spirit: for the Spirit searcheth all things, yea, the deep things of God.”</blockquote><p class="verse">${bibleReferenceLinks("1 Corinthians 2:10")} · KJV</p><p>In 1 Corinthians 2, Paul contrasts human wisdom with the wisdom of God revealed by the Spirit, centered on Jesus Christ crucified. These studies point to Scripture, and their explanations, reflection questions and prayers are not additional Scripture. Examine what you read in the light of God’s Word, and explore the ${link("vision", "Seven Biblical Foundations", "inline-reading-link")}.</p></section>
    <section class="section section-muted word-library" aria-labelledby="study-title">
      <div class="container">
        <div class="study-library-heading"><div>${eyebrow("Read · Reflect · Apply")}<h2 id="study-title">Scripture Studies</h2><p>Follow the five themes below, or search for a teaching or passage. Read, understand, reflect, pray and apply the Word at your own pace. These themes are not a sequence of salvation.</p></div><div class="study-search-wrap"><label for="study-search">Search teachings or Scripture references</label><input id="study-search" type="search" placeholder="Search the Word" hidden><p id="study-count" role="status"></p></div></div>
        <nav class="study-index" aria-label="Study themes">${studyGroups().map(g=>`<a class="inline-reading-link" href="#${g.id}">${escapeHtml(g.title)}</a>`).join('<span aria-hidden="true"> · </span>')}</nav>
        ${studyGroups().map((g, i) => `<section class="study-group" id="${g.id}" aria-labelledby="${g.id}-title"><div class="study-collection continuous-collection"><header class="study-group-heading"><span class="study-number" aria-hidden="true">${String(i+1).padStart(2,"0")}</span><div class="collection-label"><h3 id="${g.id}-title" class="collection-title">${g.title}</h3><span class="verse">${bibleReferenceLinks(g.verse)} · ${g.studies.length} studies</span></div></header><nav class="study-topic-index" aria-label="${escapeHtml(g.title)} studies">${g.studies.map(t=>`<a class="inline-reading-link" href="#${escapeHtml(t.id)}">${escapeHtml(t.title)}</a>`).join("")}</nav><div class="word-study-grid">${g.studies.map(t => `<article class="word-study" id="${escapeHtml(t.id)}"><header class="study-article-heading"><h4>${escapeHtml(t.title)}</h4></header><div class="word-study-body"><blockquote class="study-excerpt"><p>“${escapeHtml(t.excerpt)}”</p><cite>${bibleReferenceLinks(t.excerptReference)} · KJV · Excerpt</cite></blockquote>${bibleLinks(t.references)}<div class="study-part"><h5>Understand the Word</h5><p><strong>Biblical context:</strong> ${escapeHtml(t.context)}</p><p>${escapeHtml(t.understanding)}</p></div><div class="study-part"><h5>Live the Word</h5><p>${escapeHtml(t.application)}</p><p><strong>Reflect:</strong> ${escapeHtml(t.reflection)}</p></div><div class="study-part"><h5>Continue in the Word</h5><p><strong>Suggested prayer:</strong> ${escapeHtml(t.prayer)}</p></div><p class="study-question">For further understanding, <a class="inline-reading-link" href="${SITE_BASE}/contact/?topic=${studyContactTopic(t.id, topicFor)}#contact-form-title">ask a question about ${escapeHtml(t.title)}</a>.</p><div class="study-related"><h5>Related studies</h5>${g.studies.filter(other => other.id !== t.id).slice(0,3).map(other => `<a class="inline-reading-link" href="#${escapeHtml(other.id)}">${escapeHtml(other.title)}</a>`).join("")}</div></div></article>`).join("")}</div><p class="collection-end"><a class="inline-reading-link" href="#study-title">Return to study themes</a></p></div></section>`).join("")}
        <p id="study-empty" hidden>No studies match your search. Try another word or Scripture reference.</p><div class="library-contact center-heading"><h2>Continue in the Word</h2><p>We welcome your questions as you search the Scriptures and seek understanding.</p><a class="button button-primary question-button" href="${SITE_BASE}/contact/?topic=biblical-understanding#contact-form-title">Ask a Biblical Question</a></div>
      </div>
    </section>`;
}

const pages = {
  word: wordLibrary,
  home: () => `
    <section class="cinematic-hero" aria-labelledby="hero-title">
      <div class="cinematic-hero-photo" role="img" aria-label="Scripture-inspired golden gates opening into radiant light"></div>
      <div class="cinematic-hero-light" aria-hidden="true"></div>
      <div class="cinematic-hero-shade"></div>
      <div class="container cinematic-hero-content">
        <div class="cinematic-kicker"><span class="kicker-line"></span> ESTABLISHED NOVEMBER 1926 <span class="kicker-line"></span></div>
        <h1 id="hero-title">${escapeHtml(SITE_CONTENT.PAGE_COPY.home.heading)}<br><em>${escapeHtml(SITE_CONTENT.PAGE_COPY.home.emphasis)}</em></h1>
        <p class="cinematic-lead">${escapeHtml(SITE_CONTENT.PAGE_COPY.home.lead)}</p>
        <p class="cinematic-description">${escapeHtml(SITE_CONTENT.PAGE_COPY.home.description)}</p>
        <p class="hero-theme">The Unsearchable Riches of Christ</p><blockquote class="hero-scripture">“In whom are hid all the treasures of wisdom and knowledge.” <cite>${bibleReferenceLinks("Colossians 2:3")} · KJV</cite></blockquote>
        <div class="actions cinematic-actions">${link("word", "Explore the Word", "button button-brass")}${link("visit", "Plan Your Visit", "button button-ghost")}</div>
      </div>
    </section>
    <section class="home-flow-group home-worship" aria-label="Worship and fellowship">
      ${serviceTimesSection()}
      <div class="container worship-links"><p>Learn what to expect when you ${link("visit", "plan your visit", "inline-reading-link")}, or ${link("sermons", "watch worship services", "inline-reading-link")}.</p>
      <div class="worship-preview continuous-worship">${slideshow()}</div>
      </div>
    </section>
    <section class="section home-flow-group home-journey" aria-labelledby="home-deep-word">
      <div class="container center-heading"><h2 id="home-deep-word">Knowing Christ and Walking in His Word</h2><blockquote class="journey-anchor">“But God hath revealed them unto us by his Spirit: for the Spirit searcheth all things, yea, the deep things of God.” <cite>${bibleReferenceLinks("1 Corinthians 2:10")} · KJV</cite></blockquote><p>The <a class="inline-reading-link" href="${SITE_BASE}/word/#gospel">gospel of Jesus Christ</a> declares that Christ died for our sins, was buried and rose again the third day according to the Scriptures (${bibleReferenceLinks("1 Corinthians 15:1–4")}). Our hope rests in Jesus Christ. Explore His Word and grow in faithful obedience.</p></div>
      <div class="container home-foundations-preview"><h3 id="spiritual-journey-title">Seven Biblical Foundations</h3><ol>${SITE_CONTENT.BIBLICAL_THEMES.map((theme,i)=>`<li><a class="inline-reading-link" href="${SITE_BASE}/word/#${["gospel","baptism","holy-spirit","renewing","discernment","resurrection","abiding"][i]}">${escapeHtml(theme.title)}</a><small>${bibleReferenceLinks(theme.reference)}</small></li>`).join("")}</ol><p>Read more about the ${link("vision", "Seven Biblical Foundations", "inline-reading-link")}.</p></div>
      <div class="container home-extra"><div class="continuous-reflection">${scriptureSection("home")}</div></div>
    </section>
    ${kingdomGallery()}
    <section class="section home-flow-group home-life" aria-labelledby="home-life-title"><div class="container split-section"><div class="section-photo">${image(IMAGES.exterior, "Exterior of Open Door Church with its brick sign")}</div><div class="section-copy"><h2 id="home-life-title">A Legacy of Faith. A Future of Purpose.</h2><p>Since November 1926, Open Door has remained anchored in God’s Word through generations of ministry.</p><p>Discover ${link("about", "our history", "inline-reading-link")}, meet ${link("leadership", "our leadership", "inline-reading-link")}, and learn about ${link("vision", "our vision and mission", "inline-reading-link")} and ${link("ministries", "ministries", "inline-reading-link")}.</p></div></div>${upcomingEventsSection()}</section>
    <section class="section container home-connect" aria-labelledby="home-connect-title"><div><h2 id="home-connect-title">Let Us Walk Together in Faith</h2><p>Ask a biblical question or share a prayer request with the church.</p></div><div class="actions"><a class="button button-primary question-button" href="${SITE_BASE}/contact/#contact-form-title">Ask a Question</a><a class="button button-outline" href="${SITE_BASE}/contact/#prayer-form-title">Request Prayer</a></div></section>`,
  about:
    () => `${editableIntro("about")}
    <section class="section container split-section"><div class="section-photo">${image(IMAGES.exterior, "Open Door Church exterior and entrance")}</div><div class="section-copy">${eyebrow("Established 1926")}<h2 id="history-story">An Unchanging Foundation</h2><p>Through seasons of growth and transitions of leadership, the church has remained anchored in God’s Word as its standard for life.</p><p>Guided by a Winner’s Mindset, Open Door seeks to equip believers to walk in Christ’s victory spiritually and naturally. We are grounded in truth and growing in Christ, even through trials.</p><p>Learn about ${link("leadership", "our leadership", "inline-reading-link")} and ${link("vision", "our vision and mission", "inline-reading-link")}.</p></div></section>
    <div class="heritage-flow">
      ${kingdomBanner("set-2-throne-room-scene.webp", "A Heritage of Faith", "Our history is grounded in the Word of God.")}
      ${centennialTimeline()}
    </div>
    <div class="refined-group about-next">
    <section class="section section-muted"><div class="container center-heading">${eyebrow("1926–Present")}<h2>Honoring 100 Years</h2><p>We celebrate the faithfulness of God and the generations who have helped carry the ministry forward.</p></div></section>
    <section class="section container split-section reverse"><div class="section-photo">${image(IMAGES.welcome, "Open Door Church welcome area with chairs and wall decorations")}</div><div class="section-copy">${eyebrow("Looking ahead")}<h2>Remaining Steadfast in the Faith</h2><p>Our commitment remains to stand on biblical truth, cultivate faith, and pursue excellence in serving God and others.</p><div class="actions">${link("vision", "Our Vision & Mission", "text-link")}${link("leadership", "Our Leadership", "text-link")}</div></div></section>
    </div>
    ${scriptureSection("about")}`,
  leadership:
    () => `${editableIntro("leadership")}
    ${leadershipProfiles()}
    ${scriptureSection("leadership")}`,
  beliefs:
    () => `${editableIntro("beliefs")}
    <section class="section container split-section"><div class="section-photo">${image(IMAGES.pulpit, "Open Door Church pulpit and cross")}</div><div class="section-copy">${eyebrow("Grounded in scripture")}<h2>God’s Word Is Our Standard</h2><p>The Holy Spirit guides us in truth. We believe the Bible is the inspired, infallible, and authoritative Word of God.</p><p>We believe the same Spirit who empowered the early Church continues to empower believers today.</p></div></section>
    ${kingdomBanner("set-1-living-word-scene.webp", "The Living Word", "The Scriptures remain our standard for faith and practice.")}
    <section class="section section-muted"><div class="container belief-grid" id="belief-statements">${beliefs.map(([name, body, reference], i) => `<article class="belief-card"><span class="card-number">0${i + 1}</span><h2>${name}</h2><p>${body}</p><p class="verse">${reference}</p></article>`).join("")}</div></section>
    ${gospelInvitation()}
    ${spiritualTeaching()}
    ${scriptureSection("beliefs")}`,
  vision:
    () => `${editableIntro("vision")}
    ${kingdomBanner("set-1-holy-spirit-scene.webp", "Seek First the Kingdom", "Faith and purpose guided by the Holy Spirit.")}
    <section class="section container narrow"><div class="center-heading">${eyebrow("Our vision")}<h2>Know God’s Purpose. Walk by Faith. Finish the Race Set Before Us.</h2><p>Our vision is to see believers growing in Christ, walking by faith, and faithfully fulfilling God’s purpose for their lives.</p></div></section>
    ${missionScriptures()}
    ${spiritualJourney()}
    ${scriptureSection("vision")}`,
  ministries:
    () => `${editableIntro("ministries")}
    ${kingdomBanner("set-2-spiritual-warfare.webp", "Faith Expressed Through Obedience", "Growing together in Christ, serving one another in love, and applying the Word of God in our daily lives.")}
    <div class="refined-group ministry-directory">
    <section class="section container" aria-labelledby="ministries-overview">
      <div class="center-heading">${eyebrow("Serving with purpose")}<h2 id="ministries-overview">Growing and Serving in the Body of Christ</h2><p>Explore opportunities to connect, grow, and serve.</p></div>
      <div class="feature-grid">
        <article class="feature-card"><span class="feature-icon" aria-hidden="true">✦</span><h3>Worship Together</h3><p>Gather around worship and the teaching of God’s Word.</p>${link("visit", "Plan a Visit", "text-link")}</article>
        <article class="feature-card"><span class="feature-icon" aria-hidden="true">✧</span><h3>Grow in Faith</h3><p>Learn about the biblical beliefs and vision that guide our church.</p>${link("beliefs", "Explore Our Beliefs", "text-link")}</article>
        <article class="feature-card"><span class="feature-icon" aria-hidden="true">✺</span><h3>Get Connected</h3><p>Ask the church team about current groups and ways to serve.</p>${link("contact", "Ask About Ministries", "text-link")}</article>
      </div>
    </section>
    ${ministryDirectory()}
    </div>
    ${scriptureSection("ministries")}`,
  events:
    () => `${editableIntro("events")}
    ${kingdomBanner("set-2-holy-spirit-scene.webp", "Gather in Faith", "A place to worship, connect, and encourage one another.")}
    <div class="refined-group event-directory">
    ${upcomingEventsSection({ showAllLink: false })}
    <section class="section section-muted"><div class="container editorial-cta"><div>${eyebrow("Visit us")}<h2>Worship With Us</h2><p>Find our location, explore the sanctuary, and check the service schedule before visiting.</p></div>${link("visit", "Plan Your Visit", "button button-primary")}</div></section>
    </div>
    ${scriptureSection("events")}`,
  sermons:
    () => `${editableIntro("sermons")}
    <section class="section container split-section"><div class="section-photo">${image(IMAGES.hero, "A message being delivered at Open Door Church")}</div><div class="section-copy">${eyebrow("Worship & the Word")}<h2 id="sermons-media">Transformed Through the Living Word</h2>
      <div class="refined-inline-cta">
        ${eyebrow("Official church Facebook")}
        <h3>Watch & Stay Connected</h3>
        <p>Find worship services and updates on our <a class="inline-reading-link" href="${escapeHtml(FACEBOOK_URL)}" target="_blank" rel="noopener noreferrer">official Facebook page</a>.
      </div></div></section>
    ${scriptureSection("sermons")}`,
  visit:
    () => `${editableIntro("visit")}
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
    () => `${editableIntro("giving")}
    ${kingdomBanner("set-2-cross-scene.webp", "Honour the Lord With Thy Substance", "Giving is an expression of worship, obedience, gratitude, and trust in God. We give willingly and cheerfully, honoring Him with what He has entrusted to us.")}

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
      <p class="giving-scripture-note">Malachi addresses Israel’s covenant responsibilities, Proverbs teaches honoring the Lord with firstfruits, and Paul encourages willing generosity. These passages are not a promise of personal wealth or a reason to pressure anyone to give.</p>
    </section>

    <section class="section section-muted" aria-labelledby="tithely-heading">
      <div class="container editorial-cta">
        <div>
          ${eyebrow("Online giving")}
          <h2 id="tithely-heading">${GIVING_URL ? "Tithely Giving" : "Tithely Giving — Coming Soon"}</h2>
          ${GIVING_URL ? "<p>Give online through the church’s verified Tithely giving page.</p>" : "<p>Open Door Church plans to offer online giving through Tithely. The church’s verified giving link will be added here when available. Online donations are not yet enabled on this website.</p>"}
          <p>For current giving instructions, please contact the church. Do not send payment card or banking details through email forms.</p>
          <a class="text-link" href="${SITE_BASE}/contact/?topic=giving#contact-form-title">Ask About Giving</a>
        </div>
        ${GIVING_URL ? `<a class="button button-primary" href="${escapeHtml(GIVING_URL)}" target="_blank" rel="noopener noreferrer">Give Online</a>` : `<span class="coming-soon" aria-label="Online giving is not yet available">Online Giving Coming Soon</span>`}
      </div>
    </section>
    ${scriptureSection("giving")}`,
  contact:
    () => `${editableIntro("contact")}
    <section class="section container"><div class="contact-grid"><article class="info-card"><h2>Visit</h2><p>${escapeHtml(CHURCH_ADDRESS)}<br>${directionsLinks()}</p>${link("visit", "Plan Your Visit", "text-link")}</article><article class="info-card"><h2>${CHURCH_PHONE ? "Call or Email" : "Email Us"}</h2><p>${emailLink()}</p>${CHURCH_PHONE ? `<p><a href="tel:${escapeHtml(CHURCH_PHONE.replace(/[^+\d]/g, ""))}">${escapeHtml(CHURCH_PHONE)}</a></p>` : ""}</article><article class="info-card"><h2>Stay Connected</h2><p>Follow Open Door Church on our <a class="inline-reading-link" href="${escapeHtml(FACEBOOK_URL)}" target="_blank" rel="noopener noreferrer">official Facebook page</a> for worship services, announcements, and community updates.</p></article></div></section>
    <div class="refined-group contact-forms contact-forms-stacked">
      ${churchForm("contact")}
      ${churchForm("prayer")}
    </div>
    ${scriptureSection("contact")}`,
};

function groupedNavigation(page) {
  const item = (id) => link(id, NAV.find(([key]) => key === id)[1], page === id ? "active" : "", page === id);
  return ["home", "about", "beliefs", "word", "ministries", "visit", "giving", "contact"].map(item).join("");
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
        ${link("word", "Explore the Word")}
        ${emailLink()}
        <a href="${escapeHtml(FACEBOOK_URL)}" target="_blank" rel="noopener noreferrer" aria-label="Open Door Church official Facebook page">Facebook ↗</a>
        ${link("giving", "Giving")}
      </div>
    </div>
    <nav class="container footer-page-links" aria-label="All website pages">${NAV.map(([id,label]) => link(id,label)).join("")}</nav>
    <div class="container footer-bottom">
      <span>© ${new Date().getFullYear()} Open Door Church. All rights reserved.</span>
      <a href="#main" class="back-to-top">Back to top ↑</a>
    </div>
  </footer>`;
}
