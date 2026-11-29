# Open Door Church

## Rooted in Truth. Equipped to Win

*A legacy of faith. A future of purpose.*

**Established:** November 1926\
**Location:** 402 W Oklahoma St, Pampa, TX 79065

**Facebook:**\
[Official Open Door Church Facebook Page](https://www.facebook.com/share/1DZhR4D1Pu/?mibextid=wwXIfr)

---

## About Open Door Church

Open Door Church exists to help people know Jesus Christ, grow in their faith, and live with purpose. Through worship, biblical teaching, discipleship, prayer, and outreach, we seek to serve our community and honor God.

Our ministry is guided by four core principles:

- **Imagine**
- **Innovate**
- **Initiate**
- **Investigate**

The Scriptures remain the foundation of our faith and ministry.

---

## Website Purpose

This website serves as the primary online presence for Open Door Church. It provides information about:

- Worship services
- Church beliefs
- Vision and mission
- Ministries
- Events and announcements
- Sermons and media
- Giving opportunities
- Visitor information
- Prayer requests and contact information

---

## Website Structure

| Page             | Purpose                                             |
| ---------------- | --------------------------------------------------- |
| Home             | Welcome, service times, events, and church overview |
| About            | Church history and centennial heritage              |
| Our Pastor       | Approved pastoral biography and photograph          |
| Beliefs          | What We Believe                                     |
| Vision & Mission | Vision, mission, and Winner's Mindset               |
| Ministries       | Opportunities to connect and serve                  |
| Events           | Church events and announcements                     |
| Sermons & Media  | Messages and Facebook resources                     |
| Plan Your Visit  | Visitor information and directions                  |
| Giving           | Tithes and giving information                       |
| Contact          | Contact forms and prayer requests                   |

---

## Content Management Instructions

### Content Preservation

Preserve all approved:

- Church wording
- Scripture references
- Beliefs and doctrinal statements
- Ministry descriptions
- Historical information
- Vision and mission statements

Do not rewrite church content or publish unverified information without leadership approval.

---

### Updating Church Information

Verify before publishing:

- Service times
- Event dates
- Contact information
- Ministry leaders
- Social media links
- Giving links
- Visitor information

Only publish confirmed information.

### Current Service Times

- Sunday Morning: Sunday School at 10:00 AM; Morning Worship at 11:30 AM.
- Wednesday: Worship & Word at 6:15 PM.

Edit `data/service-times.json` and rebuild to update the Home and Plan Your Visit pages, including the visitor FAQ.

The public church email is `Opendoorcogic1907@gmail.com`. Edit `data/church.json` and rebuild to update the contact links and the default email recipient. Topic-specific routing can be configured in `email-config.js`.

### Our Pastor

The new Our Pastor page is linked under About. Edit `data/pastor.json` after the pastor approves the profile. Enter the name, an array of biography paragraphs, and an optional approved image path (for example `assets/images/pastor.webp`). Add the photo to the assets folder before rebuilding. Leave unconfirmed fields blank. Do not publish an invented biography or a photograph without permission.

---

### Forms and Communication

The website currently uses email-based contact forms.

- Forms do not store data.
- Forms prepare an email in the visitor's email application.
- Users must manually send the message.
- Do not collect sensitive financial, legal, or medical information through forms.

---

## Design System

## Design Philosophy

The website should communicate:

- Biblical truth
- Hospitality
- Trust
- Excellence
- Clarity

The experience should feel welcoming, accessible, and easy to navigate for first-time visitors.

---

### Modern Royal 3.1 – Divine Presence

Current design direction:

- Scripture-centered presentation
- Kingdom-themed artwork
- Warm, welcoming atmosphere
- Mobile-first responsive layouts
- Accessible navigation
- Full-image display without cropping
- Subtle motion and visual effects
- High readability and strong contrast

Modern Royal 3.2 – Seamless Kingdom Flow builds on Divine Presence with continuous lighting, coordinated background edges, subtle gold particles and sparkles, and the existing refined gold frames. Decorative motion can be paused and respects reduced-motion preferences.

Modern Royal 3.3 – Refined Simplicity groups related content, reduces repeated navigation, simplifies the footer, and organizes visitor and contact information. Approved Scripture, artwork, full-image containment, and decorative effects remain protected.

Modern Royal 3.4 – Kingdom Harmony brings a shared teal-to-linen transition system, a unified heritage layout, connected mission principles and biblical applications, balanced contact forms, and approved Christ-centered wording. Existing artwork, full-image containment, gold framing, and motion preferences remain protected.

---

### Brand Colors

| Color         | Hex     |
| ------------- | ------- |
| Deep Teal     | #164C52 |
| Muted Teal    | #478487 |
| Moran Brown   | #82583F |
| Warm Linen    | #EEE6D9 |
| Antique Brass | #B89A55 |

---

## Typography

### Headings

- Cinzel

### Body Text

- Lato

---

## Artwork Guidelines

- Preserve approved church photography.
- Preserve Kingdom of Heaven artwork collections.
- Use full-image containment.
- Avoid aggressive cropping.
- Obtain permission before publishing identifiable people.

---

## Technical Overview

The site is built using:

- HTML
- CSS
- JavaScript

Hosting:

- Current: GitHub Pages
- Future: Cloudflare Pages

No backend server or database is required.

---

## Important Files

| File            | Purpose                               |
| --------------- | ------------------------------------- |
| script.js       | Main content and page templates       |
| styles.css      | Shared design system                  |
| interactions.js | User interactions and navigation      |
| seo-pages.json  | SEO metadata                          |
| build-seo.js    | Page generation and SEO build process |
| email-config.js | Email routing configuration           |
| data/church.json | Public address and email             |
| data/service-times.json | Confirmed service schedule    |
| data/pastor.json | Approved pastor profile              |
| assets/images   | Photography and artwork               |

---

## Development Workflow

### Local Preview

1. Open the project in VS Code.
2. Open `index.html` using Live Server.
3. Verify navigation, images, forms, and responsive layouts.

---

### Build Commands

```powershell
node --check script.js
node --check interactions.js
node --check build-seo.js
node build-seo.js
python -X utf8 format-html.py
python -X utf8 validate.py
```

---

## Release Checklist

Before publishing:

- Verify church content
- Verify Scripture references
- Verify service times
- Verify event information
- Check desktop layouts
- Check mobile layouts
- Test forms
- Review accessibility
- Validate links
- Confirm Facebook and giving links

---

## Modern Royal 3.5 – Kingdom Excellence

- Open service schedule and a prominent Plan Your Visit navigation action.
- All eleven pages, approved beliefs, Scripture quotations and original artwork retained.
- Events are filtered by the Pampa calendar date; Home shows up to three upcoming events, and Events shows all upcoming events. Use `YYYY-MM-DD` dates in `data/events.json`.
- Email forms remain disabled until JavaScript attaches the submission handler. If unavailable, use the displayed direct church email. The website prepares email only; visitors must send it themselves.
- Keep contact and prayer forms stacked. Update the confirmed schedule in `data/service-times.json` and the public address/email in `data/church.json`.
- Publish only the leadership-approved pastor biography and photograph; use `data/pastor.json`. New formal beliefs, testimonies and any weekly Scripture selection require church approval.
- SEO: set `SITE_URL` to the confirmed HTTPS origin and `SITE_PATH` to the actual deployment path before building. For GitHub Pages use the repository subpath; for a custom domain at its root use an empty `SITE_PATH`. Do not publish a placeholder canonical URL or sitemap.
- Retain the existing appearance, artwork dimensions, accessibility settings and motion controls when refactoring styles.

---

## Stewardship Statement

This website exists to support the mission of Open Door Church and serve the community with clarity, excellence, and biblical truth.

*"For no one can lay any foundation other than the one already laid, which is Jesus Christ."*\
**1 Corinthians 3:11**
