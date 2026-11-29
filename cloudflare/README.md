# Open Door Church — Online Admin Center

This package is for the person who manages the church's Cloudflare account. It is an optional deployment of the entire website using Workers with Static Assets and D1, rather than a second administration site attached to a separately deployed static Pages project. The Worker renders published content so that public pages change when a leader publishes a draft. Images and other static files are included. The static Pages ZIP remains useful for a simpler, local-editing workflow.

## Before starting

Use a church-controlled account and confirmed domain. Stay on Workers Free and the Free Zero Trust plan. The Worker uses a D1 database, Cloudflare Access, and optional Turnstile and Email Service. It does not use R2 or a paid image service. Upload new leadership photos using the local editor, then rebuild and redeploy the assets; online uploads are not implemented. When redeploying, export live content first and reconcile local changes with the database. Seeding never replaces existing published data.

1. Install Node.js and Wrangler, sign in with `npx wrangler login`, and create a D1 database using `npx wrangler d1 create open-door-content`.
2. Copy `wrangler.jsonc.example` to `wrangler.jsonc`. Enter the database ID, confirmed HTTPS origin, and your Access team hostname and application audience. Do not commit secrets. The example intentionally disables workers.dev and preview URLs. Add a confirmed custom-domain route only when ready. See https://developers.cloudflare.com/workers/configuration/routing/custom-domains/.
3. In Cloudflare Zero Trust, create a self-hosted Access application covering the chosen hostname's `/admin` and `/admin/*` paths, including the bare path. Allow only authorized emails and require MFA with your identity provider. Configure session expiration and test logout. The Worker also validates the signed Access JWT, issuer, audience, expiry and administrator role. Set `ADMIN_ROLES` using `npx wrangler secret put ADMIN_ROLES`; its value is a JSON object mapping confirmed lowercase email addresses to `super`, `leadership`, or `editor`. Do not use the same account for everyone. Change or revoke roles through the account, not the website. See https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/.
4. Initialize the database: `npx wrangler d1 execute open-door-content --remote --file=schema.sql`, then `npx wrangler d1 execute open-door-content --remote --file=seed.sql`. The seed only creates the first state row. Back up the database and keep the local development package safe. The database stores published content, one shared draft, and up to eight recent published snapshots.
5. Run `npx wrangler deploy` after the domain and Access policy are configured. Visit `/admin/` on the confirmed domain. Test with an authorized and unauthorized account, and confirm no private content appears in public responses. Super administrators can restore revisions and edit restricted settings; leadership can edit teaching and publish drafts; editors can edit schedules, events and ministries but cannot publish. The preview is sandboxed and does not send forms. This is a shared draft workflow, not a multi-user approval queue. A leadership or super administrator publishing the saved draft is the approval action. Changes to the church address, email routing, artwork assets, full SEO metadata and administrator role assignments require configuration or a new deployment.

## Direct contact submissions (optional)

Until these steps are complete, public forms continue to open the visitor's email application.

- Configure Cloudflare Email Service for the sending domain and verify the church's receiving email address. Set `FROM_EMAIL` and `TO_EMAIL` in Wrangler; add `"send_email": [{"name":"EMAIL","destination_address":"your-verified-church-inbox"}]` to the configuration. On Workers Free, delivery is restricted to verified recipients. The site shows an on-screen result, not an automatic email to the visitor. Docs: https://developers.cloudflare.com/email-service/api/send-emails/workers-api/.
- Create a Turnstile widget for the real hostname. Set `TURNSTILE_SITE_KEY` in Wrangler and use `npx wrangler secret put TURNSTILE_SECRET` for the secret. The Worker checks the verification token, action and hostname. Keep the secret private. Docs: https://developers.cloudflare.com/turnstile/get-started/server-side-validation/.
- Redeploy and verify each form with actual test messages. If email delivery or verification fails, the page displays an error. The site does not store form messages in D1. Confirm delivery in the church inbox. Avoid logging form bodies. Consider Cloudflare rate limiting and usage alerts before enabling public direct submissions.

## What needs testing

This source package has not been deployed in a real Cloudflare account. Live Access authentication, D1 concurrency and restoration, Turnstile, email delivery, account limits, mobile rendering and cross-browser navigation must be tested before launch. Keep the public static site available until those tests pass. Public requests rendered by the Worker count toward its free request limit; a high-traffic site may need a different architecture. The final domain is needed for canonical URLs and sitemap. There is no monthly-cost guarantee if limits or products change. Review the free plan limits and any future paid options before enabling them.

## Upgrading from 4.0

Version 4.1 adds 18 studies, KJV excerpt fields and optional leadership profile fields. The seed is for a new database only. If 4.0 is already deployed, export the existing D1 row and reconcile its published and draft content against the 4.1 schema (including all 36 study IDs). Preserve approved edits and keep a private backup. Existing snapshots with the old schema cannot be restored without migration. Do not run a destructive replacement of live data.

## Maintenance note (4.4.3)

The public build now runs in a temporary workspace, so creating a Cloudflare package leaves your development pages and domain settings untouched. The direct email link stays visible, including when direct sending is unavailable. Worker-rendered pages include social metadata and honor reduced-motion preferences from startup.

## Maintenance note (4.4.4)

The online page renderer now uses versioned shared asset URLs so changes to styles or scripts are easier to pick up after deployment. Domain metadata is generated only for a valid HTTPS origin. The online editor preserves the study identifiers and requires a verified Facebook link.

Version 4.4.7 retires the public study page. Archived study records remain in admin state for compatibility with existing D1 revisions. Do not overwrite live data. Deploy the new public assets and generated worker together.
