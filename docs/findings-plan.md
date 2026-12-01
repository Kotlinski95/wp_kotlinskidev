# Findings: action plan and tracker

Source backlog: `docs/findings.md`. One row per point.

## Legend

| Mark | Meaning |
| --- | --- |
| `[ ]` | To develop: not started, being investigated, or blocked on input |
| `[~]` | In development: partly fixed, more work left |
| `[p]` | Developed, pending deployment: fix is done and tested locally, not on production yet |
| `[x]` | Deployed and verified on production |

## Summary

- To develop `[ ]`: 1.2, 2.2, 3.1, 3.2, 4.1, 4.2, 5.1, 6.1
- In development `[~]`: 2.1, A2, A5
- Pending deployment `[p]`: 1.1, 1.3, 2.3, 3.3, 3.4, A1, A3, A4, A6, A7, A8, A9
- Deployed `[x]`: none yet

## Release status (2026-12-01)

- **Theme** `feature/T35-findings-fixes` (wp_kotlinskidev): not committed. CHANGELOG `[Unreleased]` is filled. Next step: `npm run release -- --patch` (was blocked for the assistant), commit, PR. The deploy workflow ships the theme on merge.
- **Accessibility plugin** `feature/skip-landmarks-header` (`~/Projects/kotlinskidev-accessibility`): not committed. Next step: `npm run release` (1.1.1), commit, PR, then update through Dashboard > Updates.
- **Content (DB)**: changed on Local first. Mirror it to prod after the owner's OK, see A5.
- Rule: content changes are made on Local first, the owner verifies, then they are mirrored to prod.

## Tracker

| State | ID | Item | Status | Branch / PR | Needs from owner |
| --- | --- | --- | --- | --- | --- |
| [p] | 1.1 | Articles lightbox zoom | Fixed locally, waiting for theme release 2.9.1 | theme `feature/T35-findings-fixes` | Verify on iPhone after deploy |
| [ ] | 1.2 | Video stops after navigation | Blocked: needs input | | Page pair, browser, device |
| [p] | 1.3 | Accessibility settings applied late | Fixed in the plugin: for saved Bigger text, Line height, Cognitive reading or Dyslexic font, the inline bootstrap hides the page, preloads the chunks, applies all sizes in one pass, then shows the page (2.5 s safety). Waiting for plugin release 1.1.1 | plugin `feature/skip-landmarks-header` | Test on prod after the update |
| [~] | 2.1 | GTmetrix regression | Speed dial CSS deferred (pending deployment). The cause of the drop is still unknown | theme `feature/T35-findings-fixes` | GTmetrix numbers as text or screenshot (the report URL returns 403 to tools) |
| [ ] | 2.2 | Image loading and cache warm-up | Blocked: needs input. Edge cache verified `HIT` | | Warm-up log tail from the server |
| [p] | 2.3 | Homepage canvas polish | All 4 home cards redrawn to match their titles (websites, optimization, web apps, performance analysis), with less gold. Mobile autoplay now stays active until the next card takes over or the card leaves the screen | theme `feature/T35-findings-fixes` | Review on local, then deploy |
| [ ] | 3.1 | Portraits | Blocked: needs input | | Real source photos |
| [ ] | 3.2 | Remove AI-style em dashes | Blocked: needs input. 270 found | | Edit local DB then sync, or edit prod directly |
| [p] | 3.3 | Login page and theme cover redesign | Fixed locally, waiting for theme release 2.9.1 | theme `feature/T35-findings-fixes` | Check the 2FA and lost-password screens after deploy |
| [p] | 3.4 | PWA logo | Icons made from the logo mark: `docs/brand/pwa-icons/` (192, 512, maskable 512, Apple 180). Upload them and set them in the PWA plugin at deploy | | Nothing |
| [ ] | 4.1 | Analytics: exclude owner | Todo. GA4 tag found behind consent | | GA4 property access to verify |
| [ ] | 4.2 | Load testing | Blocked: needs input | | Approval and time window |
| [ ] | 5.1 | Security assessment | Blocked: needs input | | Approval of scope |
| [ ] | 6.1 | Post-deploy regression check | Todo, runs last | | Nothing |
| [~] | A2 | Blue and purple accents on mobile | Blue fixed: line-clamp "Czytaj więcej" underline and Complianz glow and focus. The purple line between the cards was not reproduced (fresh WebKit shows none). The screenshot is from 07:10, before the 2.9.0 deploy | theme `feature/T35-findings-fixes` | Recheck on iPhone after deploy |
| [p] | A1 | Accessibility plugin: skip to Header, Main, Footer | Fixed locally, waiting for plugin release 1.1.1 | plugin `feature/skip-landmarks-header` | Test on prod after the update |
| [p] | A3 | Mobile in-view highlight flips back to the previous card | Fixed: the card covering most of the band wins, switching follows scroll direction, and the canvas follows the card highlight. Canvases keep a live animation while active (scrolling devices, rolling charts, waterfall) | theme `feature/T35-findings-fixes` | Verify on a phone after deploy |
| [p] | A4 | Speed dial "Accessibility" label in Arial | Fixed: `.kt-speed-dial__action` uses `font: inherit` | theme `feature/T35-findings-fixes` | Nothing |
| [~] | A5 | Footer social icons like the About page, plus WhatsApp | Prod: footer patterns 4133/4134 restyled (no logos-only) with WhatsApp (`wa.me/48608418911` plus a PL/EN pre-filled message). Local: the same, plus small footer icons (24 px) and WhatsApp on About pages 17/394. Still to do on prod: small footer icons and WhatsApp on About 17/394. Backups: scratchpad `footer-blocks-backup.txt`, `about-backup.txt` | content (DB) | "go prod" |
| [p] | A6 | Social icon glow removed | Removed the `drop-shadow` filter on `.wp-block-social-link-anchor svg` (`lazy.scss`, `accessibility.scss`) | theme `feature/T35-findings-fixes` | Nothing |
| [p] | A7 | Mobile backdrops for language, search and hamburger, plus the admin-bar gap | Language and search backdrops are now visible and close on tap (`backdropSelector` in `dropdown-panel.ts`). The mobile menu sizes to its content so its backdrop shows. Gap root cause: `backdrop-filter` on the sticky `<header>` made it the containing block for the fixed panels. Removed from `nav.scss` (the blur stays on `header::before`) | theme `feature/T35-findings-fixes` | Hard reload on local and recheck |
| [p] | A8 | Speed dial backdrop with editor controls | New attributes `backdrop`, `backdropColor`, `backdropOpacity` (45 %), `backdropBlur` (2 px), with a Backdrop panel in the editor. It renders as a sibling before the dial (the dial's `translate` would trap it) and closes the dial on tap | theme `feature/T35-findings-fixes` | Tune the values in the editor if needed |
| [p] | A9 | Theme cover with contact details | `screenshot.png` 1200 x 900: logo plus name, role, phone, email, website and city, in champagne gold | theme `feature/T35-findings-fixes` | Nothing |

When an item is deployed: change `[p]` to `[x]`, move its ID in the Summary, and add a dated line to the Log.

## Plans

### 1.1 Articles lightbox zoom

1. Reproduce on the production homepage in Chrome. Capture the computed styles of the zoomed image and its parents.
2. Compare the Articles markup with the footer's (`src/blocks/gallery-lightbox/`, `image-grow-fill`, `clip-to-radius`, `image-hover-overlay`). Likely suspects: `overflow: hidden`, `transform` or `contain` on an ancestor, which traps a `position: fixed` child.
3. Fix: render the zoomed image outside the card (portal to `body` or a `<dialog>`), so no card style can clip it.
4. Tests: unit test for the portal, visual check in the Articles section and the footer.

### 1.2 Video stops after navigation

1. Reproduce on production with the page pair from the owner. Watch `play()` promise rejections and `video.paused` in the console.
2. Check `src/blocks/cover-video-controls/`, `hero-carousel/video-first-frame.ts` and the back/forward cache (`pageshow` with `persisted`).
3. Likely fix: on `pageshow` and on init, set `muted` and `playsinline`, then call `play()` again. Hide the browser's own play overlay when `controls` is off.
4. Verify on Chrome, Safari desktop and iOS Safari.

### 1.3 Accessibility settings applied late

1. Measure: the time between first paint and the moment the `ka11y` classes appear on `<html>`.
2. Add a small inline script in `<head>` (under 1 KB, no dependencies). It reads the saved preferences (`ka11y` in localStorage) and adds the feature classes to `<html>` before first paint.
3. Make sure the CSS for those classes is critical or inline, otherwise classes alone do not help.
4. Changes go in the accessibility plugin repo, release 1.1.1, update through Dashboard > Updates.

### 2.1 GTmetrix regression

First evidence (2026-12-01): the homepage HTML is 697 KB, with 293 KB of inline CSS in 55 `<style>` tags and 92 inline SVGs. That is the top suspect for FCP and LCP.

1. Get the old and current GTmetrix reports. Compare LCP, FCP, TBT, CLS and the waterfall.
2. Find which blocks inline the largest CSS (per-block styles, Asset CleanUp settings, `should_load_separate_core_block_assets`).
3. Move repeated CSS into cached stylesheets. Inline only the above-the-fold CSS.
4. Re-run GTmetrix and write the before/after table here.

### 2.2 Image loading and cache warm-up

Done so far: Cloudflare edge `HIT` for pages and images checked on 2026-12-01. Images send `cache-control: public, max-age=31536000`. A repeated `MISS` in DevTools was a stale browser copy served through the service worker.

1. Read the warm-up log on the server: `sudo tail -n 20 /var/log/kotlinskidev-cache-warm.log`. Check that the 1 a.m. full run and the 5-minute checks succeed.
2. Check that the cron file still exists: `cat /etc/cron.d/kotlinskidev-cache-warm`.
3. Check Cloudflare security events for challenged requests from the server (Bot Fight Mode, see `docs/cache-warming.md`).
4. Optional: the PWA service worker stops handling images and static files, so the browser cache and DevTools show the real source. PWA plugin 1.2.1.

### 2.3 Homepage canvas polish

1. Agree on the direction with 1 to 3 reference visuals.
2. Improve lighting, materials and depth in `src/blocks/canvas-background/`. Keep the device-pixel-ratio cap and the reduced-motion fallback.
3. Budget: no extra main-thread time above the current value on a mid-range phone. Check with a Performance trace before and after.

### 3.1 Portraits

1. Owner provides real photos. The best is a short session against a dark grey or black backdrop.
2. Light retouch only: exposure, color, background clean-up. No face changes from generative tools.
3. Export WebP and AVIF in the sizes the layouts use. Replace in the media library, keeping the same attachment IDs.

### 3.2 Remove AI-style em dashes

1. List every `—` in posts, pages, templates, patterns, Yoast titles and descriptions, PL and EN.
2. Rewrite each sentence by hand: comma, colon, period or a new sentence. Keep the dash only in ranges or quotes where it is correct.
3. Apply through the WordPress connection, with revisions kept. Then purge the cache.

### 3.3 Login page and theme cover redesign

1. Owner shares the target look, or confirms "match the current homepage".
2. Login page: style `wp-login.php` through `login_enqueue_scripts` with the theme tokens (colors, fonts, radius). The page stays on the hidden login URL (WPS Hide Login).
3. Theme cover: a new `screenshot.png` (1200 x 900) that follows the current design.
4. Check keyboard focus, contrast, and the error and 2FA (Wordfence) screens.

### 3.4 PWA logo

1. Owner provides the new logo.
2. Generate 192, 512 and maskable 512 PNGs, an `apple-touch-icon` 180, and a favicon SVG and ICO.
3. Update the PWA plugin settings (icon192/icon512), the site icon, and the manifest. Bump the SW cache name.
4. Verify by installing on Android Chrome and iOS Safari.

### 4.1 Analytics: exclude owner

Found on 2026-12-01: GA4 `G-C94RSELTTX`, loaded behind Complianz statistics consent.

1. Check that events arrive in GA4 Realtime from a private window, with and without consent.
2. Exclude the owner: do not print the GA tag for logged-in administrators. This is safe with page caching, because logged-in pages are never cached. Also add a GA4 internal-traffic filter for the owner's IPs.
3. Check that the tag is not loaded twice (theme, Complianz, Site Kit).

### 4.2 Load testing

1. Agree on a time window and the limits: for example a ramp to 50 virtual users for 5 minutes, cached pages only.
2. Run k6 or `postman performance` from outside Cloudflare. Allowlist the test IP in Bot Fight Mode only for the window.
3. Watch Lightsail CPU and memory and the Apache and PHP-FPM logs. Report p95 latency, errors, and the first point where it breaks.

### 5.1 Security assessment

1. Passive first: HTTP headers and CSP, exposed files (`/.git`, `/wp-config.php.bak`, `readme.html`), REST user enumeration, XML-RPC, plugin versions against WPScan and Patchstack data.
2. Configuration review: Wordfence, WPS Hide Login, Cloudflare WAF and AOP, SSH (key only, port closed by default), deploy secrets.
3. Controlled tests of the theme's own endpoints (contact form, REST routes) on Local first, then a light check on production.
4. Report with severity, evidence and fixes. Fix critical and high first.

### 6.1 Post-deploy regression check

Run the list in `findings.md` section 6.1 after each release that closes an item here. Record the date and result in this file.

## Log

- 2026-12-01: tracker created. First evidence collected for 2.1, 2.2 and 4.1.
- 2026-12-01: 1.1 not reproduced on desktop (1512 x 766). The homepage has two core lightboxes: the "Associate" image (`hover-zoom-bg kt-image-hover-overlay`) and the footer portrait. The Associate image zooms to 1029 x 686 with no gap. The 4 article cards have no lightbox. Waiting for a screenshot to confirm which image and viewport.
- 2026-12-01: 1.1 root cause from the iPhone screenshot (`IMG_3404.PNG`): the core lightbox copies the "Associate" figure with its classes. On touch devices the in-view hover script then marks the copy `is-in-view-hover`, and the `hover-zoom-bg` rule scales and clips it. The footer portrait has no hover class, which is why it works. Fix on `feature/T35-findings-fixes`: `src/scripts/in-view-hover/eligibility.ts` skips `.wp-lightbox-overlay`, and `src/styles/global.scss` resets the transform and hides the hover overlay content inside the lightbox. A new test is in `eligibility.test.ts`.
- 2026-12-01: 2.1 local Lighthouse on the production homepage: mobile 96 (FCP 1.7 s, LCP 2.6 s, TBT 0, CLS 0), desktop 100 (FCP 0.4 s, LCP 0.7 s). The LCP element is the hero carousel poster, with `fetchpriority=high` and not lazy-loaded. The only render-blocking file is `style-speed-dial.css` (new in 2.9.0, footer speed dial). Fix: the file is added to `kotlinskidev_get_always_deferred_style_handles()`. The GTmetrix report URL returns 403 to automated fetches, so its own numbers are still needed to explain the drop. A likely factor is GTmetrix testing from a region whose Cloudflare cache is cold.
- 2026-12-01: 3.2 found 270 em dashes in production content: about 50 pages, 20 `kt_modal` posts, template 7498 (14), and Yoast descriptions on pages 767 and 1061. `db/sync-to-prod.sh` overwrites production with the local database, so edits made only on production would be lost on the next sync.
- 2026-12-01: theme branch `feature/T35-findings-fixes` collects 1.1, 2.1 (speed dial CSS deferred), 2.3, 3.3, A2, A3, A4, A6, A7, A8, A9. Full JS suite 2665 pass, PHP unit 1491, integration 751. Not committed yet.
- 2026-12-01: plugin branch `feature/skip-landmarks-header` collects A1 and 1.3, with budgets raised (bootstrap 1300, loader 4250, every page 5530 B gzip). JS 943 pass, PHP 860. Not committed yet.
- 2026-12-01: prod content changes made today: footer template part (speed dial added), accessibility settings (launcher hidden, language switcher off, backdrop on), footer social patterns 4133/4134 (A5, first part). Caches purged.
- 2026-12-01: the PWA plugin 1.2.0 and the theme 2.9.0 are on prod. Prod theme updates come from the deploy workflow; the native theme update button is meant for client sites.
