# Bloom Memories — Unofficial Concept Prototype

An independent portfolio/learning prototype exploring how digital postcard collections inspired by Pikmin Bloom could become personalized printed keepsake albums. It is not affiliated with, endorsed by, or sponsored by Nintendo, Scopely Explore or the Pikmin Bloom development team.

## Stack

- HTML + Vite
- SCSS + Bootstrap 5.3 + Bootstrap Icons
- Vanilla JavaScript with an ES module entry and an ordered Vite virtual module in `vite.config.js`
- Tab-scoped `sessionStorage` for sample drafts, cropped covers, shopping preferences and simulated orders
- No real game integration, authentication service, payment gateway, shipping API, or print provider

## Localization architecture

- `src/js/locales/zh-Hant.js` — Traditional Chinese dictionary
- `src/js/locales/en.js` — English dictionary
- `src/js/locales/ja.js` — Japanese dictionary
- `src/js/i18n.js` — locale/currency manager and phrase localization helper

Add a new language by creating a locale dictionary, registering a dynamic import in the `loaders` map of `i18n.js`, and adding its option to the language menu. Recognized template phrases are wrapped in `data-i18n` spans, while static navigation and footer labels use explicit `data-i18n` attributes. The current dictionary keys preserve the original Traditional Chinese phrase for compatibility; for production, consider gradually migrating them to semantic keys such as `nav.home`.

## Prototype features

- Guests enter postcard selection immediately. The demo workspace requires no credentials.
- Maximum 3 active drafts per tab; submitted albums do not count toward the draft limit
- Select up to 24 mock postcards, filter by continent, region, exact place, date, method, and favorites
- Edit postcard text/date and place up to 8 decorations from 8 decoration types per postcard; decorations can be dragged around while preserving original postcard artwork; landscape postcard layout uses image on the left and writing area on the right
- Reorder postcards, crop a photo for the front cover, edit the title and subtitle, and preview one landscape postcard per page with a page-turn transition
- Set print quantity (1–20)
- Three clickable homepage album examples: “A Life Overseas”, “Our First Trip Abroad” (Yamagata), and “Baby’s Growing Years”
- Six mock products; product names, descriptions, and three specification paragraphs switch between Traditional Chinese, English, and Japanese. Product details include a gallery, quantity control (max 10), wishlist feedback, and recommendations
- Optional album-only add-ons and wishlist products can be included during album checkout
- FAQ uses the Bootstrap accordion; shipping info includes clearly marked illustrative assumptions; the contact page collects no details
- Currency choices: JPY, TWD, USD (illustrative fixed rates, not live FX); language choices: Traditional Chinese, English, Japanese; product names, descriptions, specifications, and key new interface labels are included in the separate locale dictionaries
- Mock credit-card-only checkout, custom-product policy warnings, order creation timestamp, submitted album preview and reorder flow. Only the destination region is needed to simulate shipping

## Important prototype assumptions

Destination coverage, shipping rates, production/delivery estimates, duties, return/cancellation policies, print specs, prices, and product availability are illustrative only and must not be represented as confirmed operational terms. The prototype does not collect real payment details or send contact form submissions. The postcards and product imagery are mock visuals.

## Local development and verification

Use Node 22 and run `npm ci --ignore-scripts` followed by `npm run dev`. Studio steps use hash URLs such as `#/studio/edit` for static GitHub Pages hosting. The browser re-encodes cover crops as JPEGs and stores them in this tab only.

- `npm test` runs the draft and persistence tests.
- `npm run build` builds the production site.
- `npx playwright install chromium firefox webkit` installs browser engines for local testing.
- `npm run test:e2e` uses the production build on loopback port 4189. Set `TEST_BROWSER=firefox` or `TEST_BROWSER=webkit` to change engines, or use `BROWSER_CHANNEL=chrome` with installed Chrome.
- The browser suite uses isolated local fixtures and blocks external requests. The axe smoke checks cover the home page, reader and selection screen.

## Privacy and deployment

Use fictional content. This is a local demo with no real identities, authentication, analytics, payments or uploads to a server. Tab storage is readable by scripts on the same origin in the tab and may survive browser session restoration. Use the footer clear button before leaving a shared computer. The privacy page offers a separate, confirmed deletion of the old `postcardBookConcept` localStorage entry and `bloom-cover-photos` IndexedDB database. Older data is never imported automatically.

Deploy only the checked `dist/` output. Add reviewed image paths to `scripts/public-images.txt` after checking metadata and visible location labels. Never put secrets in client code or `VITE_*` variables. Keep private originals outside the public tree. Use a dedicated origin to avoid sharing storage with other apps.

The HTML embeds a CSP and a no-referrer policy. Local Vite servers also send the HTTP headers defined in `vite.config.js`. For hosting that supports custom response headers, apply the same policies at the edge, including `frame-ancestors 'none'` and `Permissions-Policy`. GitHub Pages does not run the Vite server.
