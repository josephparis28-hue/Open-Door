# Open Door Church

**Rooted in Truth. Equipped to Win.**  
*A legacy of faith. A future of purpose.*

Established November 1926 · 402 W Oklahoma St, Pampa, TX 79065

## About the website

This website was built to help people get to know Open Door Church and find a place to grow in their relationship with Jesus Christ. It brings together our history, what we believe, the Winner’s Mindset, service information, ministries, events, worship, giving, and ways to connect with the church.

Modern Royal 4.4.8 is called **The Simplicity That Is in Christ**. The Unsearchable Riches of Christ and The Deep Things of God remain central themes. The heart of this update is 1 Corinthians 2:10. Rather than simply adding more Scripture references to each page, we want visitors to see how the Word of God relates to everyday life. The public site now keeps Scripture and teaching on its remaining pages. The former seven Biblical Foundations remain archived in development and admin data, not on public pages.

The new teaching material is for church leadership to review before publishing. The website can point people to Scripture, and spiritual revelation comes from God through His Spirit. We have tried to keep Scripture quotations faithful to the KJV, explain passages in context and distinguish our own explanations and suggested prayers from the Bible itself. The artwork is Scripture-inspired, not a literal record of heaven. The Winner’s Mindset and the four guiding principles are applications of biblical truth, not additional Scripture.

## What's new in this version

We simplified the header and grouped the footer links so every page is easy to find. Reading links now sit inside the relevant sentences, with buttons kept for the main visitor, prayer and contact actions. More space between sections and studies gives the reader time to reflect. We also removed repeated wording, added relevant Scripture links and connected each study to related subjects.

The homepage now has six main sections so visitors can find what they need without reading everything at once. The former study library is archived in the development data and is not published. The visitor FAQs and leadership biographies are also presented directly. Scripture references link to the KJV on Blue Letter Bible, and relevant links lead to remaining teachings. Buttons are reserved for essential actions such as asking a question, requesting prayer or planning a visit. Supporting information is linked within sentences and headings. Form selections and slideshow controls remain because they have a practical purpose. The gallery keeps its eight original images with centered captions and links. The layout uses shared widths, spacing and a gentle lighting and reveal system on every public page. The pause control and device reduced-motion setting still work. We replaced semicolons in original website prose with commas and conjunctions where needed, but left exact Bible quotations and code syntax alone.

- The homepage now connects the gospel-centered welcome, service times, the gospel, Kingdom artwork and opportunities to worship and serve. Water Baptism and Receiving the Holy Spirit have direct links to their teachings.
- Page jump links, clearer buttons, consistent focus and hover styles, and more intentional spacing help people find what they need on small and large screens.

- Eighteen additional studies include the gospel, new birth, sanctification, holiness, the mind of Christ, the inner man, the Kingdom of God and the return of Jesus Christ. All 36 studies include a short KJV excerpt, its context, a reflection and a practical application.
- Each public page has its own Scripture-centered focus and a link to related teaching and questions.
- All eight Kingdom gallery images remain in place, with explanations and clickable Scripture references.
- Contact topics include general questions, first-time visits, biblical questions, spiritual growth, prayer, ministries, events, giving and other assistance.
- Email is required on every form. Phone numbers are optional unless a visitor requests a call. A first-time visitor does not have to write a message or provide a date or guest count. Prayer requests require a message but not a name.
- The global Pause Visual Effects setting now also controls slideshow rotation, smooth scrolling and decorative CSS transitions. Device reduced-motion settings are respected.
- The local Admin Center can edit archived studies and contact topics. The separate Cloudflare backend package includes a starting implementation for private drafts, role-based access, publishing and revision recovery.

In 4.4.1 we checked the navigation and reading flow again, removed a repeated contact-form note, tightened validation on online submissions, and improved the local preview and link checker. The layout and approved teaching text are unchanged.

In 4.4.2 we kept the existing design and corrected filtered study links, browser scroll restoration and form validation. The online form also keeps a direct email fallback visible.

In 4.4.3 we made Cloudflare packaging independent of the development files, kept the direct email link visible, and aligned the online site’s social metadata and reduced-motion startup with the static site. The biblical content and visual design have not changed.

In 4.4.4 we made study search more forgiving, made the mobile menu close when you tap outside it, clarified the email alternative and kept the current footer page easier to spot. The online build now versions its shared assets and checks deployment origins more carefully. The seven foundation titles and their order are now protected in both editors. The same Scripture, artwork and design remain in place.

In 4.4.6 we improved contrast in the Scripture reflection links, kept the desktop church name on one line, shortened the welcome paragraph, softened the artwork halo and blended the teal and linen section edges. The Scripture quotations and teaching text remain unchanged.

In 4.4.5 we checked the flow and alignment again. The home foundation titles now lead to their corresponding foundation in Vision & Mission. Scripture ranges keep their complete labels and open the KJV chapter at the first verse. More references within captions and explanatory text are clickable, the mobile footer and jump links take less space, and the same quiet reveal system reaches long sections and the nested home reflection. We also removed a repeated question button from the study library. The seven foundations, study text and artwork remain unchanged.

In 4.4.7 we removed the Explore the Word page and its public links. The home page now has one main visit button, the gospel link points to What We Believe, and the seven foundations remain on Vision & Mission. The 36 study records remain in development and admin data for future use, excluded from public browser bundles.

In 4.4.8 we removed the seven separate foundation sections from Home and Vision & Mission, removed the standalone Speaking in Tongues and Deliverance teachings, and kept Water Baptism and Receiving the Holy Spirit. Requests and questions are linked directly in the two teaching cards. Deliverance remains a contact topic. The full artwork is used in the banners and image frames fit the complete picture. Archived content remains available privately.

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

You need Node.js to rebuild the site and Python 3 with Beautiful Soup 4 for the formatting tool. From the project folder, run:

```powershell
node build-seo.js
python -m pip install beautifulsoup4
python format-html.py
python validate.py
```

To see the website locally, use a local web server (for example VS Code Live Server). Don't open the HTML directly from the file explorer, because some browser features work differently from a file URL.

### Updating content with the local Admin Center

You don't have to edit code for routine updates. Start the local editor with:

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
| `data/biblical-themes.json` | Seven Biblical Foundations |
| `data/spiritual-teaching.json`, `data/word-studies.json` | Biblical teaching material (36 studies archived) |
| `data/contact-topics.json` | Contact categories and topics |
| `data/page-content.json` | Page introductions and homepage wording |
| `data/gallery.json`, `data/artwork.json`, `data/scriptures.json` | Artwork and Scripture content |
| `script.js`, `styles.css`, `interactions.js` | Templates, visual design and browser behavior |
| `site-content.js` | Generated content; rebuild instead of editing this file |
| `email-config.js` | Public email routing for the email-opening forms |
| `seo-pages.json`, `build-seo.js` | Page descriptions and generated HTML, canonical URLs and sitemap |
| `tools/` | Local editor, photo tools and Cloudflare packaging |
| `cloudflare/` | Optional private online backend source and setup guide |

Please preserve approved church wording, Scripture references and historical information. Keep unconfirmed service times, events, leadership details and giving links blank until they are verified. Scripture quotations should remain exact; explanations and applications should be identified as such.

## Hosting on Cloudflare

There are two different ways to use Cloudflare. Choose the one that fits what the church needs right now.

**Public website only:** Upload the separate Cloudflare Public ZIP to Pages using Direct Upload. The file has the public pages, artwork and browser code, but no local Admin Center, source data or private history. The forms open the visitor's email application; visitors must send their prepared message themselves. When you update content using the local editor, rebuild and upload a new public package.

To build another public package, set the confirmed domain first (replace the example below with your own confirmed domain):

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

The Cloudflare Admin package supports editing leader profiles, saving drafts and publishing, but adding new portrait files still requires the local workflow and redeployment. If an older online database is already in use, export it and reconcile the new study and leadership fields before deploying this version. Do not overwrite live church data with the initial seed.

The 36 studies include short KJV excerpts alongside context, understanding, application, reflection and prayer. The excerpts and new explanations need a final review against the Bible by church leadership before publishing.
