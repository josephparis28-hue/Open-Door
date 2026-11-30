# Open Door Church

**Rooted in Truth. Equipped to Win.**  
*A legacy of faith. A future of purpose.*

Established November 1926 · 402 W Oklahoma St, Pampa, TX 79065

## About the website

This website was built to help people get to know Open Door Church and find a place to grow in their relationship with Jesus Christ. It brings together our history, what we believe, the Winner’s Mindset, service information, ministries, events, worship, giving, and ways to connect with the church.

Modern Royal 4.7 — **Divine Harmony** keeps the website centered on Jesus Christ and the Word of God. The public pages share a header and footer, with Leadership directly accessible from the main navigation. Wednesday is listed before Sunday without changing any service times.

The What We Believe page retains the Water Baptism and Receiving the Holy Spirit teachings. Baptism emphasizes the transfer from darkness into the Kingdom of Heaven through Jesus Christ, and the Holy Spirit teaching emphasizes being guided into all truth. Scripture references remain clickable and KJV quotations are distinguished from explanatory text. Request links prefill editable messages, topic and subject where applicable. Static contact forms prepare an email for the visitor to send, while direct sending requires the optional configured Cloudflare backend.

Artwork retains its complete natural proportions and centered captions. The Leadership page supports approved pastor and team profiles, without displaying invented people.

## Finding your way around

| Page | What you'll find |
| --- | --- |
| Home | Welcome, service schedule, events, worship photos and Kingdom artwork |
| Our History | The church's story and centennial heritage |
| Our Leadership | Leadership information and approved photographs |
| What We Believe | Church beliefs and teaching on water baptism and receiving the Holy Spirit |
| Vision & Mission | The Winner’s Mindset and four guiding principles |
| Ministries | Ways to serve and grow together |
| Events | Upcoming gatherings and announcements |
| Sermons & Media | Worship services and messages on Facebook |
| Plan Your Visit | Directions, photos, service information and first-visit form |
| Tithes & Giving | Biblical stewardship and giving information |
| Contact | General and biblical questions, prayer and church contact information |

## Working on the website

The site is written in readable HTML, CSS and JavaScript. Most of the information that changes regularly lives in JSON files in the `data` folder. The page templates live in `script.js`; `styles.css` controls the shared design and `interactions.js` handles the slideshow, navigation, forms and motion controls. `build-seo.js` turns the templates and data into complete HTML pages that search engines can read.

You need Node.js and Python 3 to rebuild and validate the site. For the current GitHub Pages deployment, use these commands in PowerShell from the project folder:

```powershell
$env:SITE_URL="https://josephparis28-hue.github.io"
$env:SITE_PATH="/Open-Door"
node build-seo.js
python validate.py
```

Unused styles from retired layouts have been removed; shared component styles and reserved artwork are retained. Generated pages carry versioned asset URLs. Rebuild after editing shared CSS, JavaScript or JSON so visitors receive the current files. The formatter is available for local inspection, but generated HTML should be rebuilt before publishing.

To see the website locally, use a local web server (for example VS Code Live Server). Don't open the HTML directly from the file explorer, because some browser features work differently from a file URL.

### Updating content with the local Admin Center

The local Admin Center is included in the separate development package, not the public GitHub Pages repository. From the extracted development folder, start the local editor with:

```powershell
node tools/admin-server.js
```

Open `http://127.0.0.1:8787/admin/` in your browser. Choose a section, make your changes and review the preview. You can save a private draft or rebuild the website with approved changes. Close the server with Ctrl+C when you are finished. The local editor is only for your own computer; don't expose it to the internet or upload its private folders to hosting.

For leadership photo normalization, see `tools/requirements-admin.txt` and install the dependencies with `python -m pip install -r tools/requirements-admin.txt`. The local editor keeps draft and revision files in `.admin-private/`; back that folder up privately if you want to retain the history.

### Where to make changes

| File or folder | What it does |
| --- | --- |
| `data/church.json` | Public contact information, Facebook and verified Tithely link |
| `data/service-times.json`, `data/events.json` | Confirmed services and events |
| `data/leadership.json`, `data/ministries.json` | Leadership and ministry information |
| `data/spiritual-teaching.json` | Water Baptism and Receiving the Holy Spirit |
| `data/contact-topics.json` | Contact categories and topics |
| `data/page-content.json` | Page introductions and homepage wording |
| `data/gallery.json`, `data/artwork.json`, `data/scriptures.json` | Artwork and Scripture content |
| `script.js`, `styles.css`, `interactions.js` | Templates, visual design and browser behavior |
| `site-content.js` | Generated content; rebuild instead of editing this file |
| `email-config.js` | Public email routing for the email-opening forms |
| `seo-pages.json`, `build-seo.js` | Page descriptions and generated HTML, canonical URLs and sitemap |
| `tools/` (development package) | Local editor, photo tools and Cloudflare packaging |
| `cloudflare/` | Optional private online backend source and setup guide |

Please preserve approved church wording, Scripture references and historical information. Keep unconfirmed service times, events, leadership details and giving links blank until they are verified. Scripture quotations should remain exact; explanations and applications should be identified as such.

## Hosting on Cloudflare

There are two different ways to use Cloudflare. Choose the one that fits what the church needs right now.

**Public website only:** Upload the separate Cloudflare Public ZIP to Pages using Direct Upload. The file has the public pages, artwork and browser code, but no local Admin Center, source data or private history. The forms open the visitor's email application; visitors must send their prepared message themselves. When you update content using the local editor, rebuild and upload a new public package.

From the separate development package, set the confirmed domain first to build another public package (replace the example below with your own confirmed domain):

```powershell
$env:SITE_URL="https://your-confirmed-domain.org"
node tools/package-cloudflare.js dist
```

Start with a new or empty `dist` folder each time. This keeps older or private files out of the upload. Zip the **contents** of `dist`, not the enclosing folder. The release package leaves domain-dependent canonical tags and sitemap out until the actual domain is known. Don't use the example domain in production.

**Online Admin Center and direct submissions:** Use the separate Cloudflare Admin package instead of the static Pages deployment for the same hostname. It includes a Worker with public-page rendering, D1 content storage, an Access-protected administration area and an optional direct email endpoint. Read the README in that package before deploying. The account, domain, administrator roles, Access application, D1 database and email/Turnstile configuration still need to be set up and tested. The package is not a deployed service.

The design targets Cloudflare Free. It avoids a paid database or image storage subscription; online image uploads are intentionally left to the local editor. Free limits and domain registration costs still apply. Please don't enable paid services without church approval.

## Contact forms and privacy

The static version uses email links and never stores form entries on the website. The online version can send messages to a verified church inbox after server-side validation and spam verification are configured. It does not promise automatic answers to spiritual questions; church leadership responds. No payment information should be submitted through the forms. These forms are not an emergency service. Keep private drafts, passwords, authentication secrets and personal information out of the public site and source repository.

## Before going live

Review the expanded teaching text with leadership, confirm service times, check contact details, add the verified Tithely link when available, and confirm the domain. Test the website on a phone and computer, including keyboard navigation, image enlargement, pause effects, contact email delivery and the Admin Center. The validation script checks internal links and assets; it is not a substitute for a full accessibility or security review.

Thank you for helping maintain a website that welcomes people, points them to Jesus Christ and encourages them to grow in God's Word.

## Adding leaders

Open the local Admin Center and choose **Our Leadership**. The featured pastor has room for an approved portrait, biography, Scripture reference, ministry responsibilities, vision, journey of faith and a video link. You can also add as many approved team profiles as you need within the editor’s limits. Choose Add leader, enter their name and official role, and optionally fill in their ministry, group, responsibilities, service date, Scripture and biography. Move entries up or down to set their display order. Profiles in the same group will appear together on the Leadership page. Leave unknown details blank.

Upload portraits through the local portrait library and select the photo for the person. Preview before saving approved information. A missing photo gets a neutral placeholder; the site never invents a name or position. Only publish information the person and church have approved. Do not enter private phone numbers or private email addresses. Visitors can contact the church through the pastoral guidance form.

The Cloudflare Admin package supports editing leader profiles, saving drafts and publishing, but adding new portrait files still requires the local workflow and redeployment. If an older online database is already in use, export it and reconcile the current teaching and leadership fields before deploying this version. Do not overwrite live church data with the initial seed.
