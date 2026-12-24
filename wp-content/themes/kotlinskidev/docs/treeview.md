# kotlinskidev Theme — Directory Tree

Full current-state file/folder tree of the theme, annotated inline. Every `docs/*.md` file describes the current, implemented state — no plans, phases, or proposals. See `docs/footer-architecture.md`, `docs/header-architecture.md`, and `docs/navigation-structure.md` for the header/footer/mega-menu block architecture in more depth.

Keep this in sync with `CHANGELOG.md`: when a change adds/removes/renames a block, pattern, template, or function module, update the relevant line here too. `node_modules/` and `build/` (both gitignored, generated) are omitted.

```text
kotlinskidev/
├── audit/                                      # site-audit pipeline (perf/a11y/SEO/security), run via npm run audit + .github/workflows/site-audit.yml
│   ├── urls.json                               # baseUrl + sitemapPath + excludePatterns — config only, page list is discovered dynamically each run
│   ├── lighthouserc.js                         # LHCI collect+upload config (no assert — regression-diff.js is the pass/fail gate, not fixed score thresholds)
│   ├── pa11yci.js                              # pa11y-ci config (WCAG2AA), page list from lib/load-pages.js
│   ├── lib/
│   │   └── load-pages.js                       # reads audit/results/urls.generated.json, throws if audit:discover hasn't run yet
│   ├── scripts/
│   │   ├── discover-urls.js                    # fetches urls.json's sitemapPath (recursing into nested sitemapindex files), applies excludePatterns, writes urls.generated.json
│   │   ├── check-images.js                     # crawls sitemap or given URLs on mobile+desktop (Playwright), flags missing/broken/unloaded images, failed image requests and empty device-frame screens
│   │   ├── check-schema.js                     # SEO check: title/meta description length, canonical, JSON-LD validity, hreflang presence
│   │   ├── check-security-headers.js           # verifies response headers against docs/security-headers.md's target values
│   │   ├── si-probe.mjs                        # Speed Index probe: Lighthouse CLI mobile with devtools throttling x N runs (median SI/LCP/CLS, Style & Layout ms), raw+brotli HTML size, filmstrip contact-sheet PNG; optional --blocked-url-patterns; output in audit/results/si-probe/
│   │   ├── merge-report.js                     # merges LHCI/pa11y/seo/security outputs into one per-URL JSON (audit/results/latest.json), connector-ready shape
│   │   └── regression-diff.js                  # diffs latest.json against the audit-history branch baseline, fails the run on regression past threshold
│   └── results/                                # gitignored — generated per run (incl. urls.generated.json), baseline persisted on the orphan audit-history branch instead
├── assets/                                     # static: css/ fonts/ icons/ images/ videos/
├── docs/                                       # architecture reference, workflow, and tooling docs (current state only)
│   ├── accessibility.md                        # accessibility review checklist (WCAG 2.2 POUR, ARIA, EAA/ADA/Section 508 cross-ref)
│   ├── breakpoints.md                          # DB-driven breakpoint system
│   ├── cache-keys.md                           # registry of every theme transient/object-cache key, its content and how it is invalidated (functions/cache.php)
│   ├── build.md                                # Webpack build architecture — entry-derivation logic, why build/ stays (not Astra's assets/css-minified pattern)
│   ├── distribution.md                         # client-site theme distribution/update-check plan (packaging, GitHub Releases vs self-hosted license server)
│   ├── env.md                                  # environment/.env variable documentation
│   ├── footer-architecture.md                  # footer template/block architecture
│   ├── git-instructions.md                     # branch/PR naming conventions
│   ├── hero-alpha-video.md                     # why iOS draws the hero alpha video through a canvas (opaque compositing bug), the fix and how to test it
│   ├── kotlinskiwind-safelist.md               # which kotlinskiwind utilities are inlined in critical.css and how to add one back to the safelist
│   ├── header-architecture.md                  # header template/block architecture
│   ├── legal-compliance.md                     # legal/privacy review checklist (GDPR, cookie consent, Impressum, EAA accessibility statement) + practical how-to steps for items with a concrete engineering fix (e.g. AI-generated media disclosure)
│   ├── navigation-structure.md                 # desktop mega-menu + hamburger architecture
│   ├── page-transition.md                      # mobile bottom nav investigation (T24): root causes (Chrome iOS fixed-bottom bug), the app shell fix and its rules, other fixes, what was tried and dropped, debugging on a real device
│   ├── performance.md                          # performance review checklist (JS runtime, rendering, network, WP backend)
│   ├── responsive-media.md                     # per-breakpoint (tablet/mobile) media system: attribute shape, supported blocks, delivery rules, variant commands, moving media to prod
│   ├── reference/                              # retired file-based artifacts kept for comparison only — not loaded/routed by WordPress
│   │   └── single-service_location-en.html     # pre-Polylang-strings EN city landing page, superseded by templates/single-service_location.html + kotlinskidev/translated-text; kept as a copy-reference, not wired into any template hierarchy
│   ├── security-headers.md                     # HTTP security header reference — GDPR/EU regulatory context, OWASP-sourced recommended values, CSP rollout plan, PHP-vs-Cloudflare split
│   ├── security.md                             # security review checklist (OWASP Top 10, WP hardening, MCP attack surface, ISO 27001 cross-ref)
│   ├── seo.md                                  # technical SEO review checklist (crawlability, schema, hreflang, Core Web Vitals overlap)
│   ├── storybook.md                            # Storybook architecture, the @wordpress/* version-alignment requirement, mocking table (MediaUpload/ServerSideRender/theme.json tokens), known gotchas, step-by-step recipe for a new block's story — see also the `storybook` Claude skill
│   ├── testing.md                              # JS/PHP unit, PHP integration, and e2e test setup + coverage baseline
│   ├── theme-colors.md                         # adaptive color token system
│   ├── theme-updates.md                        # GitHub-release theme updater: how it works, skip conditions, channels, constants/filters, release flow, client zip install, caveats
│   ├── tracking-spec.md                        # GA4 event/parameter reference, what's deliberately left to Enhanced Measurement, and the GA4 admin (Conversions/Dimensions/Explorations/Audiences) config checklist
│   └── treeview.md                             # this file — full annotated structure tree
├── bin/                                        # Node tooling scripts: check-version-sync.js, check-palette-consistency.js, i18n-check.js, write-build-id.js, setup-husky.js, push-page.mjs, package-zip.js (npm run package — builds dist/kotlinskidev.zip + .sha256 from .github/deploy-manifest.yml, verifies layout/required files; also run by the deploy workflow's publish-release job) with bin/lib/package-lib.js and bin/lib/package-lib.test.js (Jest), release-notes.js (CHANGELOG section for a tag, used for the GitHub release body), release.js (npm run release — bumps version + rolls CHANGELOG [Unreleased], flags --major/--minor/--patch/--dry-run/--force) with bin/lib/release-lib.js (pure logic) and bin/lib/release-lib.test.js (Jest); check-asset-budget.js (npm run check-asset-budget, last step of npm run verify) checks build sizes against the raw-byte limits in bin/asset-budget.json; html-snapshot.mjs (npm run snapshot:capture / snapshot:compare) saves and diffs normalized rendered markup of the pages in bin/html-snapshot-urls.txt for the clean-code refactor
├── functions/                                  # 110 PHP modules, require_once'd from functions.php (cache.php must load first)
│   ├── active-link-state.php                   # localizes the kt-link-current settings (enabled/blockClicks) onto wp-typescript as window.kotlinskidevActiveLinkState — actual link marking moved client-side to src/scripts/active-link-state.ts (was a render_block filter, ~104ms/page on a heavy homepage)
│   ├── actions.php                             # misc template_redirect / wp_head / wp_footer actions
│   ├── analytics-events.php                    # kotlinskidev_tracked_event_names() (single source of truth for the settings checkboxes below); localizes the saved kotlinskidev_enabled_analytics_events option onto wp-typescript as window.kotlinskiAnalyticsConfig.disabledEvents, which track-event.ts checks before any provider dispatch — a per-event kill switch across every platform at once, not per-platform (that stays in analytics-providers/routing.ts)
│   ├── admin-bar-styles.php                    # enqueues admin-bar style overrides, only when the bar is visible
│   ├── ai-disclosure-labels.php                # adds an "AI-generated" checkbox to Media Library attachment fields (_kotlinskidev_ai_generated post meta) + a render_block filter that appends a visible "AI-generated image/video" <span> to any core/image or core/cover block whose attachment id has that meta set, EU AI Act Art. 50(4) deployer disclosure duty
│   ├── ard-manifest.php                        # serves the Agentic Resource Discovery manifest at /.well-known/ard.json and /.well-known/ai-catalog.json (llms.txt + sitemap entries, CORS *, 1 h cache)
│   ├── article-card.php                        # kt_article_card CPT (title + linked_article_id/card_description meta, synced from the linked article via rest_insert_kt_article_card) + kotlinskidev_render_article_card_embed(), which renders templates/single-kt_article_card.html with explicit WP_Block context so its core/post-meta bindings resolve; kotlinskidev_merge_article_card_block_supports() (WP_HTML_Tag_Processor) merges the block's own color/spacing/border/typography Styles-panel overrides onto the template's existing root tag, called from src/blocks/article-card/render.php; PluginDocumentSettingPanel script (src/blocks/article-card/panel.tsx) enqueued only on the CPT's own edit screen
│   ├── article-query-manager.php               # meta boxes for per-article query control
│   ├── article-toc.php                         # kotlinskidev_article_toc_items()/_items_for_post() extract the H2 headings of a post's content into slugged id/label items, and a render_block_core/heading filter injects the matching ids so the anchors resolve; consumed by src/blocks/article-toc/render.php
│   ├── asset-paths.php                         # kotlinskidev_build_path()/kotlinskidev_build_url() — single source of truth for the build/js, build/css subfolder layout, required right after cache.php
│   ├── background-effects/                     # all background-effect-preset PHP, the second subfolder in functions/ alongside canvas/
│   │   ├── preset.php                          # kt_bg_effect_preset CPT (non-public, title+editor only, same shape as kt_canvas_scene) whose content holds exactly one kotlinskidev/bg-effect-preset-settings block; kotlinskidev_build_bg_effect_preset() parse_blocks()s the post, clamps effectType to the 5 recognized kt-bg-fx-* types (falls back to gradient-shift), sanitizes color1/2/3 and duration (1-30s, per-type default), cached in a kotlinskidev_bg_effect_preset_{preset_id} transient
│   │   └── render.php                          # render_block filter: reads $block['attrs']['backgroundEffectPresetId'], resolves it via preset.php, strips any already-baked kt-bg-fx-* class (so a stale manual-mode class from blocks.getSaveContent.extraProps can't stack with the preset's own) and sets the preset's class + --kt-bg-fx-duration/-color-1/-2/-3 inline style on the block's root tag via WP_HTML_Tag_Processor — same "resolved server-side, never baked into saved content" principle as functions/canvas/render.php, applied to what was previously a 100% client-side (extraProps-only) feature
│   ├── banner-slider.php                       # enqueues/inits banner-carousel block assets for the frontend (has_block()-gated); no longer duplicates editor-side editorScript/style enqueuing — block.json's own editorScript/style fields already cover that correctly, the removed manual version pointed at a css file (banner-carousel.css) that never gets built and had no has_block() gate
│   ├── blocks.php                              # registers block categories + every block.json (source of truth for blocks)
│   ├── blog-topic-manager.php                  # loader that requires the blog-topic-manager/ files in order (hook registration order depends on it)
│   ├── blog-topic-manager/                     # category "description" field admin UI + blog topic taxonomy helpers; also hosts the 6 render functions (kotlinskidev_render_{blog_topics_grid,category_header,category_posts_grid,other_topics,article_tags,related_articles}_fresh_per_language()) that re-run get_categories()/get_posts()/WP_Query fresh on every request instead of the retired patterns/{blog-topics-grid,category-header,category-posts-grid,other-topics,article-tags,related-articles}.php wp:pattern references — called from each render.php of the 6 src/blocks/*-dynamic/ folders (registered in functions/blocks.php, see src/blocks/blog-topics-grid-dynamic/ for why), so category/post listings always match the current Polylang language and current queried post/category instead of freezing at whatever content was active when the pattern cache (or a Site-Editor-detached wp_template DB override) last captured them
│   ├── block-attribute-escaping-guard.php      # save_post repair pass for a 3rd-party-plugin bug (confirmed: Novamira's skill-edit.php calls wp_update_post() with post_content that was never wp_slash()'d, so core's own internal wp_unslash() strips real backslashes out of correctly-escaped block attrs — "--", how WP always represents literal "--" inside a block comment's JSON attrs since raw "--" would be unsafe there, becomes bare "u002du002d"); content_save_pre runs too early to fix this (WP's final wp_unslash() happens after it, with no filter hook in between), so this hooks save_post instead and, if post_content still contains the broken pattern after the write, repairs it via a direct $wpdb->update() (bypassing wp_update_post() to avoid re-tripping the same bug on its own fix)
│   ├── border-gradient.php                     # applies --kt-border-gradient/--kt-border-width to any border-supporting block that picked a gradient (excludes kotlinskidev/button)
│   ├── breadcrumbs.php                         # breadcrumb trail builder + renderer for the kotlinskidev/breadcrumbs block, also syncs Yoast's wpseo_breadcrumb_links schema to the same trail
│   ├── block-styles.php                        # on-demand CSS registry runtime: reads src/block-styles.json, collects handles in render_block by block name, className token/prefix and template, then enqueues them at wp_enqueue_scripts (priority 20) in registry order — inlined through the critical-fragment system when a trigger block is above the fold, deferred otherwise
│   ├── button-style-variants.php               # register_block_style()s the Style variants onto core/button, kotlinskidev/content-tabs-nav-link and kotlinskidev/translated-text; the variant names come from src/button-style-variants.json and their CSS from src/styles/button-variations.scss (loaded on demand through the src/block-styles.json registry), so theme.json no longer carries styles.blocks.core/button.variations
│   ├── breakpoints.php                         # central breakpoint values, exposed to editor + front end
│   ├── cache.php                               # build-fingerprint/transient cache manager — must load first
│   ├── rest-routes.php                         # KOTLINSKIDEV_REST_NAMESPACE and the route-name constants shared by every register_rest_route() call
│   ├── canvas/                                  # all canvas-background PHP, consolidated (one of two subfolders in an otherwise-flat functions/ directory, alongside background-effects/)
│   │   ├── enqueue.php                          # kotlinskidev_post_has_canvas_scene_blocks() recursively scans the queried post's parse_blocks() output for any canvasSceneId attribute > 0, cached in a kotlinskidev_canvas_bg_present_{post_id}_{modified} transient (cloned from deferred-block-assets.php's above-fold scanner); only then enqueues the canvas-background-init build entry, so the engine never ships on pages that don't use the feature
│   │   ├── render.php                           # render_block filter: absint()s $block['attrs']['canvasSceneId'], resolves it via kotlinskidev_render_canvas_background_markup() (scene.php), and injects the resulting <div class="kt-canvas-bg" data-canvas-recipe="..."> as the wrapper's first child via a generic anchor-based preg_replace_callback (works regardless of the consuming block's own wrapper tag name) — never baked into saved content via blocks.getSaveContent.extraProps, so editing a scene later propagates to every page using it without a re-save. Also appends an optional <div class="kt-canvas-scrim"> right after it when $block['attrs']['canvasScrim'] is true, via kotlinskidev_render_canvas_scrim_markup() — a per-block-instance (not per-scene) semi-transparent overlay for keeping text readable over a busy animation, color/opacity sanitized the same way as a layer's own params
│   │   └── scene.php                            # kt_canvas_scene CPT (non-public, title+editor only, kt_modal-shaped) whose content is composed of the kotlinskidev/canvas-layer-{gradient,noise,grid-lines,blob,sweep,light-rays,curved-rays,star-field,orbit-trails,warp-field,nebula,aurora,neon-waves,hex-tiles,deep-field,floating-panels,pleiades} blocks; kotlinskidev_build_canvas_recipe() parse_blocks()s the scene, allowlists only those 17 block names, and individually clamps/validates every param (hex/preset-var colors only, hard numeric min/max server-side regardless of the editor's own control range) into a cached kotlinskidev_canvas_recipe_{scene_id} transient — the DB only ever stores numbers/strings/colors, never executable code. Also registers a canvas_recipe REST field on kt_canvas_scene (rest_api_init), exposing that same recipe so the editor's CanvasRecipePreview can render it live without duplicating the parse_blocks()/sanitization logic in JS
│   ├── card-hover-style-vars.php               # kotlinskidev_build_card_hover_style_vars( $attributes, $hover_bg_css_var ) — shared helper turning a block's cardHoverBackgroundColor/blurOtherCards/blurAmount attributes into the inline --{hover_bg_css_var}/--kt-blur-amount custom properties, used by category-posts-grid-dynamic, related-articles-dynamic, other-topics-dynamic, and tag-posts-grid-dynamic's render.php files (the $hover_bg_css_var param lets each pick the right card family's own hover-bg var — --kt-post-card-grid-card-hover-bg or --kt-blog-topics-grid-card-hover-bg)
│   ├── certificate-badge-fetch.php             # admin-ajax handler (kotlinskidev_fetch_certificate_badge) for the "Fetch details" button in certificate/panel.tsx — SSRF-guarded wp_remote_get() against an allowlisted Credly/Accredible host, parses Open Graph tags, sideloads the badge image via media_sideload_image(), caches the parsed result in a kotlinskidev_badge_fetch_{md5} transient (see docs/cache-keys.md)
│   ├── certificate.php                         # kt_certificate CPT (title + native featured image + cert_issuer/cert_issued_date/cert_description/cert_credential_id/cert_verify_url/cert_source_url meta); kotlinskidev_map_certificate_post() maps one WP_Post to the shared certificate array, consumed by kotlinskidev_get_certificates() (all published) and kotlinskidev_render_certificate_embed() (one, by ID); kotlinskidev_certificate_color_declaration() turns an optional secondaryTextColor/accentColor hex string into a bare `color:X !important;` CSS declaration (empty string when unset), merged into each element's own style attribute by the badge_card/feature_card renderers (compact_pill has no muted/accent elements, left unthreaded) to beat the has-{slug}-color utility class's own !important; three per-card renderers (kotlinskidev_render_certificate_{badge_card,feature_card,compact_pill}(), each taking an optional $wrapper_attrs string from get_block_wrapper_attributes() that swaps their hardcoded root-tag class/style for the block-supports-generated one) each have a grid-wrapping sibling (_badge_grid/_feature_cards/_compact_strip, used by src/blocks/certificates-grid-dynamic/, which always call the per-card renderer with no override) — kotlinskidev_render_certificate_embed()'s layout param picks the bare per-card renderer directly (no template/WP_Block involved) so src/blocks/certificate/ embeds compose freely inside any editor-built grid/carousel; PluginDocumentSettingPanel script (src/blocks/certificate/panel.tsx) enqueued only on the CPT's own edit screen
│   ├── contact-card.php                        # kotlinskidev_get_contact_info() reads the 4 global "Contact Info" settings (address/phone/email/hours); registers the kotlinskidev/contact-card dynamic block, wrapping address/phone/email in the same protected-content encrypted-span markup the Protected Content block uses (auto-revealed by src/scripts/protected-content.ts)
│   ├── contact-form.php                        # loader that requires the contact-form/ files in order
│   ├── contact-form/                           # contact-form block submission end-to-end: default-labels (kotlinskidev_contact_form_label() translates a saved label only when it still equals the block.json default, so edited labels stay untouched), find-block, submission-input (nonce check + sanitized fields), source-post, captcha (reCAPTCHA/Turnstile verification), attachments-step, email-body, delivery (save, wp_mail, failure alert, success redirect), handle-submit (admin-post hooks), redirect-error, nonce-endpoint (uncached admin-ajax nonce); persists every submission via contact-form-submissions.php before attempting wp_mail(), so a failed send never means total data loss
│   ├── contact-form-attachments.php            # loader that requires the contact-form-attachments/ files in order
│   ├── contact-form-attachments/               # optional contact-form file attachments: config (filterable limits 3 files/10 MB total/8 MB each, extension allow-list), request, file-name, file-inspection (finfo MIME, magic bytes, ZipArchive scan for docx/odt macros), validation, rate-limit (per-IP), storage-directory, storage (random-named private files, deleted after wp_mail), retention (failed sends kept 7 days, purged by a daily wp-cron event)
│   ├── contact-form-submissions.php            # loader that requires the contact-form-submissions/ files in order
│   ├── contact-form-submissions/               # private wp-admin "Submissions" screen (dashicons-email-alt, manage_options): table-schema (custom wp_kotlinskidev_contact_submissions table, dbDelta, versioned via admin_init self-heal), storage, admin-menu (unread-count badge, view router), delete-link, detail-view (marks read_at on first view), list-view (filter links + list table), delete-handler (nonce-gated delete) — the audit trail for "I submitted the form but never got the email"
│   ├── mail-failure-alerts.php                 # independent ntfy.sh push alert on wp_mail failure (wp_mail_failed + contact-form false return): validated https/allowed-host topic option kotlinskidev_ntfy_alert_url, 30-minute per-error throttle with suppressed count, no visitor data, plus a weekly wp-cron health-check mail to the admin address; no-op when the option is empty
│   ├── class-contact-submissions-list-table.php # Kotlinskidev_Contact_Submissions_List_Table extends core WP_List_Table — status/name/email/topic/message/date columns, All/Unread/Sent/Failed filter links, sortable date/name, bulk delete
│   ├── copyrights.php                          # [copyrights] shortcode
│   ├── cover-image-classes.php                 # lazy-loading behavior control for cover blocks
│   ├── above-fold-media.php                    # per-instance "Above the fold" registry for core/image, core/cover, core/video, hero-carousel, device-frame — kotlinskidev_is_above_fold() (legacy kotlinskidevSkipLazy fallback, only the first hero-carousel defaults on) and kotlinskidev_claim_lcp_slot(), where the first claimant per page gets fetchpriority=high plus a wp_head preload
│   ├── animated-webp.php                       # animated WebP detection (RIFF/VP8X animation bit or ANIM chunk, cached in post meta); skips sub-size generation and drops srcset so the full animation is always served
│   ├── content-visibility.php                  # render_block filter adding kt-cv-auto (content-visibility:auto) to below-the-fold top-level post-content blocks and the footer top group on singular front-end views; skips above-fold, heading/anchor, scroll-section, parallax, scroll-animation, hero and sticky/fixed subtrees; filterable via kotlinskidev_content_visibility_enabled
│   ├── image-dimensions.php                    # render_block_core/image filter filling missing width/height from the wp-image-{ID}/size-* classes or attachment metadata (SVG via width/height/viewBox, 256KB cap), plus 48x30 on Polylang switcher flag <img>s; never overwrites existing attributes, skipped in admin/feed/REST
│   ├── cover-video-controls.php                # removes loop/autoplay and adds data-kt-video-* flags (and data-kt-reveal-after-end on the cover root; with fit-aspect on, adds kt-cover-fit-video plus --kt-vr-desktop/tablet/mobile ratio vars from attachment metadata) on a core/cover video background from the "Video background" panel
│   ├── responsive-media.php                    # loader that requires the responsive-media/ files in order
│   ├── responsive-media/                       # per-device media for the blocks listed in src/blocks/responsive-media/blocks.json: registry (blocks.json adapters + attribute registration), slots, resolution (desktop/tablet/mobile src and poster fallback), ranges (media queries + preload entries used by functions/above-fold-media.php), picture (<picture> sources, srcsets, data attributes), adapters (cover image, image block, video tag), render (render_block filter)
│   ├── custom-css-vars.php                     # render_block filter: injects an editor-defined list of arbitrary CSS custom properties (name/value pairs) as inline style on kotlinskidev/icon and core/image, for theming multi-color SVGs via var(--x) in their own fill/stroke attributes
│   ├── critical-css-fragments.php              # filterable block-name→critical-CSS-fragment-filename registry + has_block()-based per-page detection, so e.g. kotlinskidev/certificate's card styles only get inlined on pages that actually use the block, not in the shared global critical.css; the search fragment is checked separately via is_search() OR is_page(['search','szukaj']) since its blocks live in templates/search.html and templates/page-search.html, not any post's content — is_page_template('page-search') looked equivalent but silently fails for the English page since its _wp_page_template meta is empty (block-theme hierarchy resolves page-search.html by slug, not by that meta value), confirmed by it actually breaking in production
│   ├── customizer.php                          # Customizer panel registration
│   ├── debug-log-rotation.php                  # kotlinskidev_maybe_rotate_debug_log() on init, WP_DEBUG-only (opposite gate from error-monitoring.php's Sentry, which is WP_DEBUG-off-only) — truncates wp-content/debug.log once it exceeds 5MB, debounced to one filesize() check per 5 minutes via a transient; prevents the unbounded multi-month log growth that degraded every request (editor preview-iframe refreshes included) until a 66MB/~459k-line log made the Site Editor unusable
│   ├── deferred-block-assets.php               # filterable block-name→handle registry + per-page above-the-fold scan/cache for CSS defer decisions
│   ├── device-frame-lightbox.php               # kt-modal shells for kotlinskidev/device-frame's "Expand on click" toggle — kotlinskidev_register_device_frame_lightbox_media() assigns each lightbox-enabled instance a unique modal id (same media attachment can be used in more than one device-frame on a page) during render, kotlinskidev_render_device_frame_lightbox_shells() prints them all once on wp_footer (not inline next to the trigger) specifically so the modal's position:fixed isn't broken by an --angled/--overlap device-frame ancestor's own transform (a transformed ancestor becomes the containing block for position:fixed descendants); reuses the existing .kt-modal/data-kt-modal-target infrastructure (functions/modals.php, src/scripts/modal-manager.ts) rather than WP core's own core/image-only lightbox, since that one hard-bails on anything that isn't an <img>
│   ├── disable-comments.php                    # site-wide comment disabling
│   ├── enqueue-scripts.php                     # main script/style enqueue pipeline; inline_critical_css() inlines the base critical.css plus any active per-block fragments from critical-css-fragments.php
│   ├── consent-banner-critical.php             # inlines the Complianz banner stylesheet as <style id="critical-css-cmplz-banner"> at wp_head priority 1 (transient keyed by filemtime), drops its deferred <link>, preloads the cookiebanner script with its exact versioned src, prints the kt-cmplz-parsed marker at wp_footer end, and emits meta kt-cmplz-skip on Complianz document pages
│   ├── cloudflare-beacon.php                   # loads the Cloudflare Web Analytics beacon after first interaction or 6 s post-load, token from Settings → Kotlinski.dev → Tracking (option kotlinskidev_cf_beacon_token), a wp-config constant or a filter; Auto-install in Cloudflare must be off
│   ├── error-monitoring.php                    # Sentry PHP SDK (vendor/sentry/sentry via Composer — the theme's first real runtime Composer dependency; production deploys must run `composer install` or vendor/ won't exist and this silently no-ops). Loaded first in functions.php, right after cache.php, so it can catch fatals from anything that follows. Only registers Sentry\ErrorHandler's exception + fatal-error handlers (not the general error handler, so warnings/notices/deprecations are never sent — keeps free-tier event quota for real page-breaking failures only), and only when a kotlinskidev_sentry_dsn option is set AND WP_DEBUG is off, so local dev never reports
│   ├── faq-layout.php                          # applies kt-faq-independent-columns-N class to core/group per its faqLayout Advanced-panel choice
│   ├── feature-toggles.php                     # kotlinskidev_feature_enabled()/kotlinskidev_toggleable_features() — single source of truth for the Settings → Customization on/off switches (project cards, article cards, service locations, certificates, custom SEO options; the version-3 migration adds `custom_seo` to already saved lists so existing sites stay on); loaded right after cache.php so every feature module below can gate its own CPT/meta/block registration on it
│   ├── in-view-hover.php                       # kotlinskidev_get_in_view_band_config() — enabled/centre/size/links of the touch in-view trigger from Settings → Customization, localized as kotlinskiTheme.inViewBand; loaded right after cache.php
│   ├── feature-card-canvas.php                 # kotlinskidev_feature_canvas_variants()/kotlinskidev_feature_canvas_render_data() — whitelists the variant, validates the CSS aspect ratio and resolves the three translated screen labels for kotlinskidev/feature-card-canvas
│   ├── filters.php                             # misc content/attachment filters
│   ├── footer-layout.php                       # Customizer settings (Appearance → Customize → Footer layout): separate left/center alignment for the footer brand and the navigation plus 1-3 mobile and 1-4 tablet link columns, exposed as body classes kt-footer-brand--center, kt-footer-nav--center, kt-footer-cols-mobile-N and kt-footer-cols-tablet-N below the desktop breakpoint; all left with one column adds no class, so the original footer is the one-click rollback
│   ├── group-divider.php                       # render_block filter (kotlinskidev_apply_grid_divider_precise_style()) for the group-divider extension's grid case: resolves the per-breakpoint kotlinskidevGridColumns attribute (mobile falls back to tablet falls back to desktop), then computes the real last-row/last-column child indices from the group's actual innerBlocks count so the divider border can be hidden exactly on the final row/column edge instead of collaborations-hairline-grid.php's background-color + 1px-blockGap approximation — emits one `<style>` tag per instance (unique kt-divider-grid-N class) with nth-child selectors scoped per breakpoint
│   ├── group-link.php                          # applies kt-group-link class + data-kt-group-link-url/target + role="link"/tabindex to a core/group with groupLinkUrl set
│   ├── icon-extension.php                      # leading-icon render_block splice for kotlinskidev/button, kotlinskidev/nav-link, core/button, core/navigation-link, core/navigation-submenu
│   ├── icon-library.php                        # adds an "Icons (SVG)" entry to the Media Library's post_mime_types type filter
│   ├── image-hover-overlay.php                 # inserts a heading/description overlay div into core/image when kotlinskidevOverlayEnabled is set
│   ├── language-switcher.php                   # [language_switcher] shortcode
│   ├── link-hover-effects.php                  # applies configurable link hover-effect classes to blocks
│   ├── list-style-variants.php                 # register_block_style('core/list', 'checkmark') — a native WP Style variation, selectable from any core/list's Styles panel on any page/pattern, no JS/custom attribute involved; applies is-style-checkmark, styled in src/styles/list-checkmark.scss (checkmark-chip rows via a single ::before layering background-color + a light/dark-swapped background-image checkmark, hairline dividers, flex align so the chip stays level with the first text line regardless of wrapping)
│   ├── load-more.php                           # render_block filter: adds kt-has-load-more class + data-kt-load-more-initial/-label/-align/-text-color/-bg-color/-border-color/-border-width/-border-radius/-hover-text-color/-hover-bg-color/-hover-border-color/-underline attributes to a core/group with loadMore.enabled set, read by src/scripts/load-more.ts to progressively reveal children and style the button (incl. hover)
│   ├── login.php                               # custom wp-login.php styling
│   ├── main-content-focus.php                  # injects tabindex="-1" onto the <main class="main-wrapper"> core/group at render time (skip-link focus target, kept out of stored markup so block validation doesn't flag an attribute the block itself can't declare)
│   ├── maintenance.php                         # loader that requires the maintenance/ files in order (admin_menu, admin_enqueue_scripts, admin_init and init hook order depends on it)
│   ├── maintenance/                            # maintenance-mode toggle: admin menu + settings page + registered fields (translated and plain), init redirect for logged-out visitors, 503 page render split into head/body and two style files, Polylang language helpers, social-link icons
│   ├── marquee.php                             # prints the single shared kt-modal-marquee shell in wp_footer for kotlinskidev/marquee (src/blocks/marquee/) — an empty title/body populated client-side per click, kept outside any transformed ancestor
│   ├── modals.php                              # kt_modal CPT + size meta, resolves/dedupes/renders modal shells for any link with opensInModal+modalId, wp_footer
│   ├── model-viewer-mime.php                   # allows .glb uploads (model/gltf-binary), overrides finfo's mismatch verdict via wp_check_filetype_and_ext
│   ├── navigation-render.php                   # loader that requires the navigation-render/ files in order (required from functions.php)
│   ├── navigation-render/                      # kotlinskidev_render_navigation_block() and its overlay/list/bar/mega mode renderers (src/blocks/navigation/render.php only echoes it): link-styles, overlay-mode, list-mode, bar-mode, mega-parse, mega-mode and templates/mega-nav.php (the mega menu markup)
│   ├── nav-reveal-render.php                   # render_block filter for core/navigation-link/-submenu, kotlinskidev/nav-*, kotlinskidev/button, kotlinskidev/social-section — reads navRevealAnimation/navRevealDelay/navRevealTranslate off $block['attrs'] and injects the class + --reveal-delay inline style via WP_HTML_Tag_Processor onto the block's own root tag (these are dynamic PHP-rendered blocks, so the editor-side blocks.getSaveContent.extraProps filter never reaches their frontend output). search-panel/language-panel are deliberately excluded here — they need the class on their *inner* .kt-search-panel__modal/.kt-lang-panel__modal div, not their outer wrapper, so they call the exported kotlinskidev_nav_reveal_class_and_style() helper directly from their own render.php instead. Also exports kotlinskidev_stagger_reveal_items(\$html, \$animation, \$class_markers, \$step=60) — walks every tag via WP_HTML_Tag_Processor and auto-staggers, in one continuous document-order sequence, every tag whose class list contains an EXACT token match for ANY of \$class_markers (not substring — "wp-block-navigation-item" must not also match the BEM child "wp-block-navigation-item__content"); used by search-panel/language-panel render.php to stagger their whole auto-generated content (search form, "Frequently visited pages" title, each popular-pages link / each language option) in one pass, no per-item editor config needed
│   ├── offers.php                              # loader that requires the offers/ files in order (init, save_post_kt_offer, render_block, rest_api_init, admin_notices, admin_bar_menu, wpseo_schema_graph and pll_copy_post_metas hook order depends on it)
│   ├── offers/                                 # kt_offer CPT (one post per service per language; offer_key/currency/is_placeholder/variants meta, Polylang-translatable) + per-language cached offer map, render_block filter resolving Offer-format spans to EUR/PLN price/duration text ('Price on request' for visitors while is_placeholder), REST routes for the editor, admin placeholder notice/admin-bar node, Yoast schema pieces
│   ├── app-shell.php                           # kotlinskidev_mark_app_shell()/kotlinskidev_app_shell_active() flag, body_class filter adding kt-app-shell, and the wp_footer priority-0 printer for the mobile footer nav markup that blocks/navigation/render.php (bar mode) defers out of .wp-site-blocks
│   ├── mobile-parallax.php                     # kotlinskidev_mobile_parallax_body_class() adds kt-mobile-parallax to body when Settings → Customization → Touch parallax is on (default), gating the scroll-driven touch parallax CSS in parallax.scss
│   ├── live-link-https.php                     # local env + Local Live Link tunnel (X-Original-Host) only: output buffer on template_redirect upgrading http:// to https:// for the local/tunnel hosts
│   ├── page-loader.php                         # renders page-loader markup on wp_body_open
│   ├── view-transitions.php                    # inline <style id="kt-view-transitions"> on wp_head priority 1 (front end only): @view-transition navigation:auto, no named elements on purpose (the header and the mobile footer nav crossfade with the page: view-transition-name makes an element a backdrop root, which killed the blur of the header's ::after pill), 180ms root crossfade, html.kt-vt hides #page-loader — all under @supports + prefers-reduced-motion:no-preference
│   ├── page-view-tracking.php                  # Page-view REST beacon route (throttled per visitor and post) + Popular Pages query source
│   ├── patterns.php                            # registers 4 custom pattern categories
│   ├── polylang-accessibility.php              # a11y fixes for Polylang language-switcher markup
│   ├── polylang-content-resolution.php         # wp_navigation/wp_block/kt_modal/kt_project_card/kt_certificate Polylang-translatable; kotlinskidev_resolve_translatable_post() resolves by slug (wp_navigation/wp_block), kotlinskidev_resolve_translatable_post_id() resolves by post ID (kt_project_card, kt_certificate — called from functions/project-card.php and functions/certificate.php so a fixed embed shows the current language's translation)
│   ├── position-z-index.php                    # render_block filter (kotlinskidev_apply_position_z_index_classes()) merging kt-position-*/kt-z-* utility classes (src/styles/position-utilities.scss) onto any block carrying a kotlinskidevPosition/kotlinskidevZIndex attribute; runs uniformly for static-save and dynamic-render blocks alike, since render_block fires on a block's final output regardless of source — no per-block PHP carve-out needed, only the JS-side attribute registration (src/blocks/position-z-index-controls/) needs one
│   ├── post-card-renderer.php                  # kotlinskidev_render_post_card( $post_id, $args ) — shared kt-post-card-grid__card markup (image/placeholder, date + badge_label-or-reading-time, title, excerpt, tags, "Read Article" button) used by functions/blog-topic-manager.php's category-posts-grid and related-articles renderers and functions/tag-archive-manager.php's tag-posts-grid renderer, so all three post-grid pages share one card design instead of three divergent inline-styled ones. The .kt-post-card-grid wrapper (src/styles/post-card.scss) is auto-fit-minmax(21.875rem) below $breakpoint-large and a fixed repeat(3, minmax(0,1fr)) above it, so 1 or 2 actual cards still size to a clean third of the row on desktop instead of stretching full-width
│   ├── project-card.php                        # kt_project_card CPT (title + native featured image + project_description/project_tags/project_url meta) + kotlinskidev_render_project_card_embed(), which resolves the passed cardId to the current language's translation via kotlinskidev_resolve_translatable_post_id() (functions/polylang-content-resolution.php) before rendering templates/single-kt_project_card.html with explicit WP_Block context AND setup_postdata() (core/post-title's render callback reads the global $post, not block context) so core/post-title, core/post-featured-image, and its core/post-meta bindings all resolve; injects the kt-image-hover-overlay markup (image-hover-overlay.php) around the featured image server-side using project_description; kotlinskidev_merge_project_card_block_supports() (WP_HTML_Tag_Processor) merges the block's own color/spacing/border/typography Styles-panel overrides onto the template's existing root tag instead of adding an extra wrapper div, which would've broken kt-equal-height-columns' `> *` direct-child selector on single-service_location.html; PluginDocumentSettingPanel script (src/blocks/project-card/panel.tsx) enqueued only on the CPT's own edit screen
│   ├── protection-helpers.php                  # loader that requires the protection-helpers/ files in order (init, wp_enqueue_scripts and AJAX hook order depends on it)
│   ├── protection-helpers/                     # protected-content block server side: RSA keys, encrypt/decrypt, block category, frontend config + loading text, [protect] shortcode, auto-protection of emails/phones (DOM + hooks), admin settings page (fields, script), decrypted-value formatting, AJAX decrypt / key regeneration / fresh nonce
│   ├── responsive-block-markup.php             # shared by the responsive-* render_block filters: device lists, opening-tag processor, add-class-once, inline custom-property merge, hashed class name
│   ├── responsive-display.php                  # per-breakpoint show/hide block attribute; no editor-side enqueue of its own — the block's React controls are bundled into editor.js via src/editor.ts's import, a standalone responsive-display.js was never generated and the now-removed enqueue 404'd on every editor load
│   ├── responsive-font-size.php                # per-breakpoint font-size attribute
│   ├── responsive-grid-columns.php              # render_block filter (kotlinskidev_apply_responsive_grid_columns_style()) for the responsive-grid-columns extension: sanitizes the per-breakpoint kotlinskidevGridColumns attribute (1-12), writes --kt-grid-columns-{desktop,tablet,mobile} custom properties onto a core/group's own grid wrapper plus the kt-has-responsive-grid-columns class consumed by src/styles/responsive-grid-columns.scss
│   ├── responsive-height.php                   # per-breakpoint min-height attribute (reuses responsive-width.php's kotlinskidev_sanitize_css_length())
│   ├── responsive-order.php                    # per-breakpoint block reorder attribute
│   ├── responsive-spacing.php                  # per-breakpoint spacing attribute
│   ├── responsive-style-dedupe.php             # holds kt-rspc-*/kt-rfs-* CSS for one head <style> while the template renders before wp_head; later/non-front-end renders keep an inline <style> unless that class already printed in the head
│   ├── responsive-width.php                    # per-breakpoint width attribute
│   ├── scroll-animation-render.php             # render_block filter: injects scrollAnimation/scrollAnimationDelay/scrollAnimationTranslate as classes onto the actual rendered root tag of EVERY dynamic (render.php) block — the scroll-animations editor extension (src/blocks/scroll-animations/index.tsx) only applies via blocks.getSaveContent.extraProps, which only affects the saved static markup; a dynamic block's render_callback rebuilds that markup fresh and discards it. Idempotent (skips if the class is already present) so it is a safe no-op for the static blocks where extraProps already worked
│   ├── scroll-restoration.php                  # sets history.scrollRestoration = 'manual' inline in <head> (wp_head priority 1) so the browser never auto-jumps to a saved scroll position before layout/marquee/ScrollTrigger settle — src/scripts/restoration.ts then does the actual restore
│   ├── scroll-section-pin-boundary-render.php  # render_block companion to src/blocks/scroll-section-pin-boundary/index.tsx's editor.BlockEdit toggle — applies the scroll-section-pin-boundary class onto a dynamic (render.php) block's real rendered root tag the same way scroll-animation-render.php does; idempotent, no-op for static blocks already covered by that extension's own blocks.getSaveContent.extraProps filter
│   ├── scroll-top-top.php                      # scroll-to-top markup (fixed-arrow/bar variants) + [scroll_to_top] shortcode
│   ├── service-location-add-city.php           # "Add City (EN + PL)" submenu page under Service Locations: nonce + edit_posts admin-post handler that creates a draft EN and PL service_location (titles "Website Development – {city}" / "Tworzenie stron internetowych – {city}", slug from sanitize_title, `city` meta), sets the Polylang languages and links them as translations; refuses a city that already exists per language
│   ├── service-location-local-content.php     # per-city meta (local_intro, local_audience, local_distance, local_faq max 2 pairs, featured_projects max 3 ids) with sanitizers; kotlinskidev/city-local-content block rendering (intro / faq / nearby sections, escaped, empty => nothing); render_block filter showing only the featured project cards on a city page
│   ├── service-location-seo.php                # readiness rule (intro + one more field), noindex follow via wp_robots/wpseo_robots and Yoast sitemap exclusion for published cities that are not ready, schema filter adding description/inLanguage/areaServed, "Local content" list-table column
│   ├── service-locations.php                   # service_location CPT (editor+custom-fields support, no archive — the "choose your city" hub is two real Pages, see below) + single "city" post-meta field, sanitized on write and exposed to REST/block editor via custom-fields support. City page body is one real, fully block-editable FSE template — templates/single-service_location.html — shared by every language: text nodes are kotlinskidev/translated-text blocks resolved via pll__() (functions/translated-text.php) instead of a per-language duplicate template, replacing an earlier single opaque PHP-rendered dynamic block that traded editability for dodging a WP core bug (a plain wp:pattern reference caches its content once, at whatever locale was active when WP_Theme::get_pattern_cache() last populated, freezing translated text in one language for every visitor). Three of the five city-bound headings/paragraphs carry a kt-gradient-text className, since Block Bindings disables inline RichText controls (bold/italic/gradient) for a bound element — gives them the same sitewide gradient without needing the toolbar. Enqueues src/blocks/service-location/panel.tsx (PluginDocumentSettingPanel for the "city" field) on the CPT's own edit screen. Also registers kotlinskidev/city-map (embed iframe + an expand button wired to src/scripts/city-map-lightbox.ts's fullsize overlay) as a PHP-only dynamic block (render_callback, no block.json/build step), rendered fresh every request, plus kotlinskidev/contact-card (functions/contact-card.php) — both listed in the same SSR-preview registration below. kotlinskidev/city-grid moved to a real block.json + render.php + editorScript (src/blocks/city-grid/, registered via `register_block_type(get_template_directory() . '/src/blocks/city-grid')`) so it gets native color/typography/spacing/dimensions supports from the Styles panel on top of its own columnsDesktop/columnsTablet/columnsMobile/gridGap + per-card background/border/radius/padding/text-color controls — see that block's own treeview entry — and no longer needs the inline-JS SSR-preview shim below. Both "Find us in {city}" section templates now use a two-column layout: an eyebrow + city heading + SEO paragraph + kotlinskidev/contact-card on the left, kotlinskidev/city-map on the right — see functions/contact-card.php. A small inline-JS `registerBlockType()` (enqueued on `enqueue_block_editor_assets`, no build step) using `ServerSideRender` so the block editor shows city-map's and contact-card's real rendered output — and a `pre_determine_locale` filter + a `kotlinskidevLang` REST field (registered for `page`/`service_location`) so that preview also renders in the *edited post's* Polylang language. Also a lang→slug map + rewrite rule + post_type_link filter so each city's own URL translates automatically (adding a language is one array entry)
│   ├── service-locations/                      # loaded in order by service-locations.php: post-type (CPT + city meta), faq-summaries (%CITY% FAQ strings), routing (slug translations, rewrite rules, per-language slug scoping, translated permalinks), city-grid (grid style vars, cards, block registration), city-map (map block), editor (panel script, block-renderer locale, SSR previews, kotlinskidevLang REST field)
│   ├── security-headers.php                    # Referrer-Policy/Permissions-Policy/CSP-Report-Only via the wp_headers filter, skips wp-admin/REST — see docs/security-headers.md
│   ├── seo-noindex-compat.php                  # detects active SEO plugin (Yoast/Rank Math/AIOSEO/SEOPress), returns query-args noindex exclusion
│   ├── seo-identity.php                        # kotlinskidev_seo_identity option (org/person/website names, per-language description and job title, logo and person image IDs, social URLs, address, knowsAbout, contact point, page slugs, expose_contact), kotlinskidev_sanitize_seo_identity() sanitizer, per-request cached kotlinskidev_get_seo_identity() (defaults merged with stored, legacy kotlinskidev_schema_logo_id fallback) and the kotlinskidev_seo_identity() accessor resolving language maps (exact language, en, first non-empty); Yoast SEO values win over ours when non-empty via kotlinskidev_seo_identity_external_overrides() (filterable, applied only in kotlinskidev_get_effective_seo_identity(), never in the stored option or sanitizer), and the SEO tab shows when a field is overridden; seo-schema.php's graph consolidation and x-default hreflang run only while the `custom_seo` toggle is on
│   ├── seo-identity/                           # loaded in order by seo-identity.php: defaults (option keys, defaults, translatable and overridable keys), sanitize (cleaners and kotlinskidev_sanitize_seo_identity), store (cached read, language, language-map resolution), overrides (Yoast overrides, effective identity, accessor)
│   ├── seo-schema.php                          # kotlinskidev_seo_consolidate_schema_graph() collapses Yoast's per-language WebSite/person nodes into one ProfessionalService (#organization) + Person + WebSite with the same ids on every language (names, social, logo, person, address, knowsAbout and contact point read from functions/seo-identity.php; email/phone only when the SEO tab opts in, never street), adds the city as areaServed on service_location pages via wpseo_schema_graph; also adds hreflang x-default via pll_rel_hreflang_attributes
│   ├── seo-schema/                             # loaded in order by seo-schema.php: context (logo, images, URLs, language), nodes (organization and person nodes), graph (id remapping, WebSite node, consolidation), hooks (wpseo_schema_graph and hreflang x-default filters)
│   ├── search-page-dynamic-blocks.php          # loader that requires the search-page-dynamic-blocks/ files in order (the template_redirect hook lives in redirect.php)
│   ├── search-page-dynamic-blocks/             # hosts the 4 render functions (kotlinskidev_render_{search_header,search_form,search_results,popular_content}_fresh_per_language()) replacing the retired patterns/{search-header,search-form,search-results,popular-content}.php wp:pattern references on templates/search.html — search-form is get_categories() lang-scoped, search-results is WP_Query lang-scoped (embeds popular-content-dynamic when the query is empty, forwarding its own cardHoverBackgroundColor/blurOtherCards/blurAmount attributes down so the fallback inherits the same hover/blur config), popular-content is WP_Query lang-scoped — so search results, the category filter dropdown, and the pre-filled query always match the real current request instead of a frozen snapshot. Registration itself moved to functions/blocks.php (see src/blocks/popular-content-dynamic/ for why), each render.php here now just calling the matching function. Also hosts kotlinskidev_redirect_search_page_query() (template_redirect, gated on is_page(['search','szukaj']) — same is_page_template('page-search') pitfall as critical-css-fragments.php above, avoided here too) — the standalone /search//szukaj/ page (templates/page-search.html, no actual query of its own) bounces any real ?s= straight to the homepage so it hits the real is_search() flow instead of rendering inline. origin-redirect.php adds kotlinskidev_redirect_search_from_home_origin() (template_redirect, 302): a non-empty ?s= on the front/static home page that is not a real search request (e.g. /en/home/?s=x) goes to the language home (pll_home_url(), else home_url('/')) with ?s= so is_search() runs; skipped when already at that path
│   ├── settings-page.php                       # loader that requires the settings-page/ files in order (admin_init and admin_enqueue_scripts hook order depends on it)
│   ├── settings-page/                          # main theme settings admin page, one file per tab (12 tabs)
│   │   ├── page.php                    # admin_menu page, tab list, active tab, register_settings orchestrator, page renderer
│   │   ├── field-controls.php          # shared helpers: boolean setting registration, batch add_settings_field, checkbox and number field renderers
│   │   ├── tab-general.php             # comment spam protection
│   │   ├── tab-theme-mode.php          # light/dark switching and default mode
│   │   ├── tab-breakpoints.php         # responsive breakpoints
│   │   ├── tab-advanced.php            # anchor scroll offset, active page links
│   │   ├── tab-login.php               # login page branding with media picker
│   │   ├── tab-tracking.php            # Facebook Pixel, Google Analytics, Cloudflare beacon, event tracking
│   │   ├── tab-customization.php       # feature toggles, touch in-view hover, touch parallax
│   │   ├── tab-site-values.php         # site-values repeater UI and its inline script
│   │   ├── tab-security.php            # CSP, Referrer-Policy, Permissions-Policy
│   │   ├── tab-contact.php             # business contact details
│   │   ├── tab-monitoring.php          # Sentry DSN and ntfy alerts
│   │   └── tab-seo.php                 # only listed and registered while the `custom_seo` toggle is on; seo-identity.php form with media picker
│   ├── site-values.php                         # kotlinskidev_site_values option rows (key/type/value; years_since, current_year, per-language static), sanitizer, per-request cached getter and a render_block filter replacing {token:key} (unknown keys left literal)
│   ├── site-identity.php                       # minimal site logo/title setup
│   ├── slider-modal-trigger.php                # opens a kt_modal when a wpe/slider slide (core/cover, .swiper-slide, modalId set) is clicked
│   ├── pwa-plugin.php                          # kotlinskidev_pwa_install_gate() — answers the WordPress PWA Manager plugin's `wp_pwa_manager_install_gate` filter: 2 page views or 30 s visible time plus a resolved Complianz consent cookie
│   ├── speed-dial.php                          # kotlinskidev_speed_dial_* helpers: sanitised corner/offset/z-index/colour/tel values, layout classes, custom-item allow-lists, built-in icon SVGs from icons.json, editor data localisation
│   ├── social-link-tooltip.php                 # adds .kt-tooltip + data-tooltip to core/social-link anchors, sourced from the screen-reader-only label
│   ├── svg-gradient-defs.php                   # injects inline SVG gradient <defs> into wp_body_open
│   ├── theme-json-trim-presets.php             # wp_theme_json_data_default filter: drops unused core default color/gradient/duotone presets and the unused default shadows from global-styles-inline-css
│   ├── svg-sprite.php                          # front-end only: collects small/currentColor SVGs into one hidden <symbol> sprite on wp_body_open and emits <svg><use href> references; full inline fallback after wp_body_open, admin, REST, AJAX
│   ├── svg-support.php                         # allows SVG uploads + inline SVG rendering; versioned transient kotlinskidev_svg_v2_{ID}; large SVGs without currentColor stay as <img> on the front end
│   ├── service-location-ready-ids-cache.php    # kotlinskidev_service_location_ready_ids( $lang ) — ordered ready service_location IDs cached per language in a 12h transient (kotlinskidev_city_grid_ready_ids_{lang}) for the city-grid cards; flushed on service_location save/trash/delete and its post-meta changes
│   ├── tag-archive-manager.php                 # registers 2 PHP-only dynamic blocks (render_callback, no block.json) replacing the retired patterns/{tag-header,related-tags}.php wp:pattern references on templates/tag.html — kotlinskidev/tag-header-dynamic, -related-tags-dynamic (get_tags()/get_posts() lang-scoped) — so a tag archive always matches the current tag/Polylang language instead of a frozen snapshot. kotlinskidev_render_tag_posts_grid_fresh_per_language() (WP_Query lang-scoped, cards are the shared kt-post-card-grid via functions/post-card-renderer.php's kotlinskidev_render_post_card()) is still defined here, but kotlinskidev/tag-posts-grid-dynamic itself is now a real folder-based block (src/blocks/tag-posts-grid-dynamic/) registered in functions/blocks.php, not a PHP-only register_block_type() call in this file — see src/blocks/tag-posts-grid-dynamic/ below
│   ├── term-latest-post-cache.php              # kotlinskidev_get_term_latest_post_id( $term_id, $taxonomy ) — latest published post ID per category/tag and language, cached 12h behind a version transient bumped on post save/delete/trash, set_object_terms and edited_term; used by topic cards and related tags
│   ├── text-gradient.php                       # applies .kt-gradient-text + a --kt-text-gradient css var to any block that picked a gradient via the kotlinskidev/text-gradient editor extension (src/blocks/text-gradient/)
│   ├── text-line-clamp.php                     # appends a Read more/Read less toggle + --kt-line-clamp-lines var to core/paragraph when kotlinskidevLineClampEnabled is set
│   ├── text-shadow-support.php                 # text-shadow style attribute for shadow-supporting blocks
│   ├── theme-setup.php                         # theme supports registration
│   ├── theme-updater.php                       # GitHub-release theme updater (plugin-update-checker, vendor/): stable/beta channel, skip on VCS checkout/disabled constant/front end, release must carry kotlinskidev.zip + .sha256, SHA-256 package verification, extracted-package folder/files/Version check, failure admin notice, cache reset after update; loaded right after cache.php
│   ├── jquery-gate.php                         # keeps jQuery off by default: at wp_enqueue_scripts 999 and wp_print_scripts 1 it deregisters jquery unless a queued script depends on it (directly or transitively), drops jquery-migrate unless something requires it, and exposes the dependents through the kotlinskidev_jquery_dependents filter; skipped for admin, customizer and administrators. Currently no script depends on jquery, so it stays off
│   ├── theme-switcher.php                      # dark/light shortcode + JS config output
│   ├── topic-card-renderer.php                 # kotlinskidev_render_topic_card( WP_Term $category ) — the kt-blog-topics-grid__card markup factored out of functions/blog-topic-manager.php's blog-topics-grid renderer so its other-topics renderer (a 4-category subset shown at the bottom of templates/category.html) renders an identical card instead of its own older inline-styled one
│   ├── tracking-scripts.php                    # Facebook Pixel + Google Analytics snippets, consent-gated via Complianz's type="text/plain" data-category="marketing"/"statistics" manual-blocking convention
│   ├── viewport-deferred-images.php            # render_block_kotlinskidev/content-tabs-item filter — swaps each non-above-fold panel <img> to data-src/data-srcset/data-sizes with a <noscript> copy of the original; skipped in admin, feeds and REST
│   ├── translated-text.php                     # registers kotlinskidev/translated-text block strings (incl. optional href) with Polylang on admin_init by scanning templates/*.html + parts/*.html for the block plus kotlinskidev/content-tabs-nav-link's "label" and any core/group's loadMore.buttonLabel attribute, calling pll_register_string() per string found — must run in a classic admin request since pll_register_string() no-ops on frontend/REST
│   └── video-poster.php                        # poster image attribute for cover-video blocks
├── includes/                                   # 3 misc PHP modules (i18n, parallax, hover animations)
│   ├── hover-animations.php                    # enqueues hover-animation editor controls + render_block filter
│   ├── i18n.php                                # theme textdomain loading + localizes translation strings
│   └── parallax-frontend.php                   # renders parallax data attributes on cover blocks
├── languages/                                  # .po/.mo translations (en_US, pl_PL)
│   ├── en_US.l10n.php
│   ├── en_US.mo
│   ├── en_US.po
│   ├── kotlinskidev.pot
│   ├── messages.mo
│   ├── pl_PL.l10n.php
│   ├── pl_PL.mo
│   └── pl_PL.po
├── parts/                                      # FSE template parts
│   ├── footer.html                             # logo/brand content-block, nav simple-grid, kotlinskidev-footer__contact (phone/email kotlinskidev/contact-detail blocks), copyrights, scroll-to-top, speed-dial
│   └── header.html                             # site logo, kotlinskidev/navigation, theme-switcher, kotlinskidev/breadcrumbs
├── patterns/                                   # 74 reusable block patterns
│   ├── about-2.php                             # About Section 2
│   ├── about-me-editorial.php                  # About Me Editorial — portrait right, credentials meta rows (design system "About me" slot me-b)
│   ├── about-us.php                            # About Us Section
│   ├── article-hero.php                        # Article Hero Section
│   ├── blog-cards.php                          # Blog Cards Grid
│   ├── certificates-badge-grid.php             # CSS-grid wp:group scaffold of individual kotlinskidev/certificate {certificateId:0} picker blocks (3 empty slots) instead of the single auto-querying certificates-grid-dynamic block — so editors can pick which certificates to show and in what order, add/remove/reorder them like kotlinskidev/project-card; empty (not real) IDs per .claude/rules/php-patterns.md's "avoid hardcoding post IDs in patterns" rule
│   ├── certificates-compact-strip.php          # single kotlinskidev/certificates-grid-dynamic {"layout":"compact-strip"} — one-line issuer pill row for a footer or under a hero
│   ├── certificates-feature-cards.php          # single kotlinskidev/certificates-grid-dynamic {"layout":"feature-cards"} — logo + context line per credential, for a homepage block
│   ├── collaborations-described-cards.php      # Collaborations Described Cards — 6 client-work cards with category/year, title, one-line result and Read more link (design system "Collaborations" slot B)
│   ├── collaborations-hairline-grid.php        # Collaborations Hairline Grid — no card fill, 1px-rule-divided logo cells, auto-fit 5-up/2-up (design system "Collaborations" slot E)
│   ├── collaborations-separate-tiles.php       # Collaborations Separate Tiles — bordered logo tiles with hover lift + accent edge (design system "Collaborations" slot F)
│   ├── collaborations-split.php                # Collaborations Split — copy left, logo wall right, stacks and centres on mobile (design system "Collaborations" slot H)
│   ├── compact-service-pair.php                # Compact Service Pair — icon/heading/copy card trio in a responsive auto-fit grid (design system "Banner templates" slot D)
│   ├── contact-page.php                        # Contact Us
│   ├── contact-with-form.php                   # Contact with Form
│   ├── content-tabs-media.php                  # Content Tabs with Media (kotlinskidev/content-tabs example, image + heading + copy per tab)
│   ├── content-tabs-services.php               # Services with Content Tabs (kotlinskidev/content-tabs example)
│   ├── counter-block.php                       # Counter Blocks
│   ├── counter-with-desc.php                   # Counter Block with Description
│   ├── cta-block-2.php                         # Call to Action 2
│   ├── cta-block.php                           # Call to Action
│   ├── cv-centered-facts.php                   # CV Centered Facts — centred name/role, 4-stat proof row, multi-button CTA row (design system "CV / resume" slot C)
│   ├── cv-document-preview.php                 # CV Document Preview — page-1 thumbnail beside two labelled PDF download rows (design system "CV / resume" slot B)
│   ├── cv-profile-card.php                     # CV Profile Card — circular photo, one primary gradient download + secondary link row (design system "CV / resume" slot A)
│   ├── cv-slim-bar.php                         # CV Slim Bar — one-line photo/name/download bar for an article end or footer (design system "CV / resume" slot D)
│   ├── deploy-pipeline.php                     # Deploy Pipeline — CI/CD status-card mockup with a CSS `@keyframes` spinner + progress sweep, `prefers-reduced-motion` guarded (design system "Banner templates" slot G)
│   ├── faq-accordion.php                       # FAQ Accordion
│   ├── faq-section.php                         # FAQ Section
│   ├── feature-cards-canvas.php                # Feature Cards Canvas — 33/66 heading column plus a 2x2 grid of kt-feature-card groups, each topped by a kotlinskidev/feature-card-canvas illustration
│   ├── featured-content-2.php                  # Featured Content 2
│   ├── featured-content.php                    # Featured Content
│   ├── features-and-benefits.php               # Features and Benefits
│   ├── features-section.php                    # Features Section
│   ├── header-default.php                      # Header Default — orphaned, not referenced anywhere
│   ├── header.php                              # Header
│   ├── hero-banner.php                         # Hero Banner
│   ├── highlight-features.php                  # Highlight Features
│   ├── home-banner.php                         # Home Banner
│   ├── how-to-prepare-checklist.php            # How To Prepare Checklist — heading/CTA row above a 4-item pre-call checklist grid (design system "How to prepare" slot D)
│   ├── how-to-prepare-phase-cards.php          # How To Prepare Phase Cards — your-side/my-side responsibility split, 7 bullets each as a core/list with the native "Checkmark" Style (is-style-checkmark, functions/list-style-variants.php + src/styles/list-checkmark.scss — reusable on any list anywhere, not pattern-specific) under a kt-prep-card__eyebrow pill (src/styles/prep-eyebrow.scss, this pattern only) (design system "How to prepare" slot C)
│   ├── how-to-prepare-step-strip.php           # How To Prepare Step Strip — 5-phase condensed card grid for a homepage block (design system "How to prepare" slot B)
│   ├── how-to-prepare-timeline.php             # How To Prepare Timeline — 9-step numbered rail with connector lines and you-bring/I-deliver chips (design system "How to prepare" slot A)
│   ├── latest-work.php                         # Latest Works Section
│   ├── link-cards-feature-stack.php            # Link Cards Feature Stack — one large featured project card + 3-row icon link stack (design system "Link cards" slot D, uses assets/icons/services/*)
│   ├── link-cards-icon-led.php                 # Link Cards Icon Led — textured icon head overlapping a text plate, uses assets/icons/services/*.svg (design system "Link cards" slot C)
│   ├── link-cards-image-band.php               # Link Cards Image Band — image band + text plate, whole-card link (design system "Link cards" slot A)
│   ├── link-cards-typographic.php              # Link Cards Typographic — no imagery, big faded index number + gradient edge accent (design system "Link cards" slot B)
│   ├── logo-showcase.php                       # Logos Showcase
│   ├── mission-goal.php                        # Mission & Goal Content
│   ├── mission-vision.php                      # Mission & Vision Section
│   ├── number-stats.php                        # Counter Stats with Sticky Section
│   ├── photo-gallery.php                       # Photo Gallery
│   ├── pricing-tables.php                      # Pricing Tables
│   ├── profile-links-card.php                  # Profile Links Card
│   ├── project-showcase-angled-peek.php        # Project Showcase Angled Peek — perspective-transformed kotlinskidev/device-frame entering from the bottom-right corner over a dark gradient panel, headline/copy top-left (design system "Project carousel banners" slot F)
│   ├── project-showcase-bottom-peek.php        # Project Showcase Bottom Peek — always-dark spotlight card, huge headline over a kotlinskidev/device-frame cropped by the section's own bottom edge (design system "Project carousel banners" slot D; supersedes the old project-carousel-bottom-peek.php/kt-device-mockup one-off, unused anywhere live)
│   ├── project-showcase-captioned.php          # Project Showcase Captioned — desktop+phone kotlinskidev/device-frame pair beside eyebrow/heading/copy/CTA text column (design system "Project carousel banners" slot B)
│   ├── project-showcase-faded-window.php       # Project Showcase Faded Window — desktop kotlinskidev/device-frame mask-faded at the bottom with a phone kotlinskidev/device-frame overlapping its corner (design system "Project carousel banners" slot G)
│   ├── service-content.php                     # Service Section with big Image (slug: services-content)
│   ├── service-grid.php                        # Service Grid (slug: services-grid)
│   ├── service-icons-grid.php                  # Service Icons Grid — 4 native icon/heading/copy cards using assets/icons/services/*.svg, native `layout:grid` auto-fit (design system "Service Card Icons")
│   ├── service-locations-grid.php              # Service Locations Grid — thin wrapper around the kotlinskidev/city-grid dynamic block (functions/service-locations.php); previously baked a WP_Query directly into the pattern, which only ran once at pattern-cache time and went stale
│   ├── services-section.php                    # Service Section
│   ├── simple-banner.php                       # Simple Banner
│   ├── simple-text.php                         # Simple Text Section
│   ├── tech-stack-chip-clusters.php            # Tech Stack Chip Clusters — scannable category-label + pill-cluster rows, good for an About page (design system "Technology stack" slot B)
│   ├── tech-stack-grouped-cards.php            # Tech Stack Grouped Cards — 4 bordered cards, each an icon head + name/note definition rows, full detail for a dedicated stack page (design system "Technology stack" slot A)
│   ├── tech-stack-icon-tiles.php               # Tech Stack Icon Tiles — 12 original monoline glyphs (assets/icons/tech-stack/*.svg, not vendor logos) in a hover-accented tile grid (design system "Technology stack" slot D)
│   ├── testimonial-section.php                 # Testimonial Section
│   ├── testimonials-grid.php                   # Testimonials Grid (slug: testimonial-grid)
│   ├── vertical-timeline-layout.php            # Vertical Timeline Layout
│   ├── work-with-me-option-cards.php           # Work With Me Option Cards — 6-card full menu of ways to collaborate, best as its own page (design system "Work with me" slot A)
│   └── work-with-me-split.php                  # Work With Me Split — pitch card left, condensed 6-row option list right, good for a homepage block (design system "Work with me" slot B)
├── polylang/                                   # language flag icons
│   ├── en_US.png
│   └── pl_PL.png
├── src/                                        # TypeScript/SCSS source, compiled by webpack into build/ (gitignored)
│   ├── blocks/                                 # 80 top-level dirs (69 registered blocks + 30 JS-only block-extension filters + 1 post-editor settings panel (service-location) across them — canvas-background/ nests 17 blocks + 1 extension in one dir, so block/extension counts exceed the top-level dir count)
│   │   ├── above-fold/                         # extension: Advanced-tab "Above the fold" toggle on image/cover/video/hero-carousel/device-frame and the deferrable blocks in functions/deferred-block-assets.php; migrates legacy kotlinskidevSkipLazy on parse and warns when more than one element on a page is flagged
│   │   │   └── index.tsx
│   │   ├── active-link-state/                  # extension: Advanced-tab opt-out for the sitewide active-page link highlight
│   │   │   └── index.tsx
│   │   ├── animated-counter/                   # extension: count-up-on-scroll for heading/paragraph/group/columns
│   │   │   ├── __snapshots__/
│   │   │   ├── counter-attributes.ts               # attribute definitions and saved class/data-* builder
│   │   │   ├── counter-panel.tsx                   # Animated Counter inspector panel
│   │   │   ├── filter.characterization.test.tsx    # Jest characterization: registration, saved extraProps and editor wrapper snapshots across a block matrix
│   │   │   ├── index.test.tsx
│   │   │   └── index.tsx
│   │   ├── article-card/                       # dynamic block (render.php, ServerSideRender preview) — cardId attribute only, embeds a kt_article_card post (functions/article-card.php) by ID; card layout/style is edited once in the Site Editor's single-kt_article_card template and propagates to every embed; full color/spacing/border/typography supports (both "border" and legacy "__experimentalBorder" keys) let an individual embed also be restyled per-instance
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit standalone with block.json's default cardId
│   │   │   ├── edit.tsx                        # Inspector card picker (post combobox over kt_article_card) + ServerSideRender preview
│   │   │   ├── index.tsx
│   │   │   ├── panel.tsx                       # PluginDocumentSettingPanel on the kt_article_card edit screen — links the card to an article, sets the optional description override
│   │   │   └── render.php
│   │   ├── article-tags-dynamic/               # dynamic block (render.php, ServerSideRender preview, no attributes) wrapping kotlinskidev_render_article_tags_fresh_per_language() (functions/blog-topic-manager.php), placed in templates/article.html — see blog-topics-grid-dynamic/ below for why this folder-based form replaced a bare PHP-only register_block_type()
│   │   │   ├── block.json
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── article-toc/                        # dynamic block (render.php) — sticky numbered table of contents for single articles (desktop column with scroll-spy, mobile floating button opening a bottom-sheet dialog), fed by functions/article-toc.php; scroll-list.ts keeps the active item visible inside the card/dialog list (container scroll, never the page)
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit placeholder
│   │   │   ├── edit.tsx
│   │   │   ├── index.tsx
│   │   │   ├── init.test.ts                    # Jest: scroll-spy, dialog open/close
│   │   │   ├── init.ts                         # viewScript: scroll-spy highlight + mobile dialog behaviour
│   │   │   ├── render.php
│   │   │   └── style.scss
│   │   ├── background-effects-controls/        # extension: curated animated CSS background/border effect classes (kt-bg-fx-*), applied via className like hover-animation-controls; manual mode (backgroundEffect/backgroundEffectColor1-3) still bakes into saved content via blocks.getSaveContent.extraProps, but a new backgroundEffectPresetId ComboboxControl over kt_bg_effect_preset posts takes over instead when set — disables the manual Effect select, skips extraProps entirely, and resolution happens server-side via functions/background-effects/render.php so editing a preset propagates everywhere without a re-save, matching the canvasSceneId pattern
│   │   │   ├── __snapshots__/
│   │   │   ├── background-effect-attributes.ts     # attribute definitions and saved class/style builder
│   │   │   ├── background-effect-panel.tsx         # Background Effects inspector panel
│   │   │   ├── filter.characterization.test.tsx    # Jest characterization: registration, saved extraProps and editor wrapper snapshots across a block matrix
│   │   │   ├── index.test.tsx
│   │   │   └── index.tsx
│   │   ├── banner-carousel/                    # full-width Swiper banner slider
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default attributes
│   │   │   ├── edit.tsx
│   │   │   ├── slides-per-view-preview.ts          # editor preview class name and CSS variables per breakpoint
│   │   │   ├── index.ts
│   │   │   ├── init.ts                         # exports initBannerCarousel(el) (returns the Swiper instance) so Storybook can mount/destroy a real carousel outside the site's own DOMContentLoaded bootstrap
│   │   │   ├── save.stories.tsx                # Storybook: real Swiper (arrows/pagination/autoplay/multi-slide/fade variants) over a hand-built static markup twin of save.tsx's JSX — the real save() crashes via useBlockProps.save()'s extraPropsFromHooks pipeline reading undefined block.json supports outside a full WP admin bootstrap. Renders via createPortal(..., document.body): nesting the same markup inside the story's normal .editor-styles-wrapper/.kt-storybook-frame ancestor chain leaves every non-first slide's image decoded (canvas drawImage confirms real pixels) but never composited/painted after a slide transition — confirmed via a real DOM element move (not just a config/CSS change) that the ancestor chain itself is the cause, not the image, not React's reconciliation, not any single CSS rule found by inspection
│   │   │   ├── save.tsx
│   │   │   └── style.scss
│   │   ├── bg-effect-preset-settings/          # kt_bg_effect_preset-only block: effectType/color1/color2/color3/duration Inspector controls (SelectControl resets duration to the new type's own default on change) for the one settings block a preset's editor content holds; save()=>null, resolved server-side by functions/background-effects/preset.php's parse_blocks() scan, never rendered directly — same shape as a canvas-background layer block but standalone (not centrally registered via an index.ts aggregator, since there's only one of it)
│   │   │   ├── block.json
│   │   │   ├── edit.tsx
│   │   │   └── index.ts
│   │   ├── blog-topics-grid-dynamic/           # dynamic block (render.php, ServerSideRender preview) wrapping kotlinskidev_render_blog_topics_grid_fresh_per_language() (functions/blog-topic-manager.php) in get_block_wrapper_attributes() — placed in templates/articles.html. Folder-based register_block_type() (functions/blocks.php) + block.json (apiVersion 3 auto-injects the style attribute from supports.spacing) replaced this block's old bare register_block_type('kotlinskidev/blog-topics-grid-dynamic', ['render_callback' => ...]) in functions/blog-topic-manager.php, which had no client-side registration and so couldn't be added/removed/reordered in the Site Editor or given margin/padding — same fix applied to its 6 siblings (article-tags-dynamic, category-header-dynamic, category-posts-grid-dynamic, other-topics-dynamic, related-articles-dynamic, tag-posts-grid-dynamic). The .kt-blog-topics-grid wrapper is auto-fit-minmax(21.875rem) below $breakpoint-large and a fixed repeat(3, minmax(0,1fr)) above it, so 1-2 actual cards still size to a clean third of the row on desktop instead of stretching full-width. A "Topic Card Style" Inspector panel exposes cardTextColor/cardBorderColor/cardBackgroundColor/buttonBackgroundColor/buttonTextColor/buttonHoverBackgroundColor/buttonHoverTextColor via ColorGradientControl, same custom-attribute-to-CSS-variable pattern as city-grid's own panel, written to --kt-blog-topics-grid-* custom properties (kotlinskidev_build_blog_topics_grid_style_vars()) and consumed in src/styles/blog-topics-grid.scss. The button's has-background/has-text-color classes are load-bearing, not decorative — global.scss's sitewide dark-mode link-hover gradient effect excludes any link carrying them, so dropping them (as an earlier pass here briefly did) makes the button's background/text vanish into that generic hover effect instead of using its own managed colors. A "Card Hover Effects" panel adds cardHoverBackgroundColor (ColorGradientControl) and blurOtherCards/blurAmount (ToggleControl + the shared BlurAmountControl from src/blocks/shared/, same component Columns/Group/Navigation use) — blurOtherCards writes a plain has-blur-siblings class onto the inner .kt-blog-topics-grid div (kotlinskidev_render_blog_topics_grid_fresh_per_language()'s new $blur_other_cards param), reusing src/styles/blur-siblings.scss's generic `.has-blur-siblings > *` selector verbatim instead of any grid-specific blur CSS
│   │   │   ├── block.json
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── blur-siblings/                      # extension: "Blur inactive items on hover" toggle on core/group and core/columns, adding has-blur-siblings — blurs/dims the block's other direct children on hover/focus-within (NestJS-style "used by" grid effect), resolved purely in CSS (src/styles/blur-siblings.scss, generic `.has-blur-siblings > *` selector — not grid-specific, works identically for core/columns' .wp-block-column children); both are static-save blocks so blocks.getSaveContent.extraProps bakes the class into saved HTML, no PHP needed. core/columns-only "Include nested columns" toggle adds has-blur-siblings-nested, extending the blur to every nested Columns block's leaf .wp-block-column (not just this row's direct ones) via a `:not(:has(.wp-block-columns))` leaf selector
│   │   │   └── index.tsx
│   │   ├── border-gradient/                    # extension: gradient option merged into the native Border panel for any block with border support (excludes kotlinskidev/button)
│   │   │   └── index.tsx
│   │   ├── breadcrumbs/                        # fixed overlay breadcrumb trail below the header, hidden on homepage by default, slides in/out in sync with the header's own scroll state
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: real BlockEdit dispatcher via RealBlockEdit (shows the InspectorControls sidebar toggle), 3 route variants via BreadcrumbsRouteContext
│   │   │   ├── edit.tsx
│   │   │   ├── index.ts                        # registerBlockType now passes full metadata (was metadata.name only) — the name-only form rendered blank with zero console output once stories went through the real BlockEdit dispatcher, since it skips the attributes/supports WP's PHP bootstrap normally fills in
│   │   │   ├── render.php
│   │   │   └── style.scss
│   │   ├── button/                             # standalone CTA button, independent normal/hover color+gradient; useInnerBlocks toggle (default off, so all existing instances are unaffected) swaps the plain-text RichText label for an InnerBlocks area allowing core/paragraph, kotlinskidev/protected-content, kotlinskidev/icon — core/button has no InnerBlocks support at all, so this is the only way to nest e.g. a protected phone number inside a button; render.php renders the wrapper as a bare `<span class="kt-button__link">` instead of `<a>` whenever useInnerBlocks is on AND its own url is empty, since a nested child with its own real link (protected-content's revealed tel:/mailto: anchor) would otherwise end up inside this block's own `<a>`, nesting anchors
│   │   │   ├── ButtonColorControls.tsx
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default attributes
│   │   │   ├── edit.tsx
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── canvas-background/                  # every canvas-background block consolidated here — the one subfolder in an otherwise-flat src/blocks/ directory, besides true WP parent/child nesting (hero-carousel/slide etc.)
│   │   │   ├── index.ts                         # central registration: imports each child's block.json+edit.tsx, defines one shared Save()=>null, registerBlockType()s all 13 layer blocks, and imports ./controls/index — this ONE file is editor.ts's only import for the whole directory, which is what makes webpack fold all 14 modules into editor.js instead of 14 separate per-block chunks (also what makes the layer blocks' editor UI work at all — their block.json files declare no editorScript, relying entirely on this bundling path)
│   │   │   ├── controls/                        # extension: canvasSceneId attribute (number, Inspector ComboboxControl over kt_canvas_scene posts) plus canvasScrim/canvasScrimColor/canvasScrimOpacity (boolean + ColorGradientControl + RangeControl, shown once a scene is picked) on any block except the usual excluded set + the layer-* blocks themselves; deliberately only 2 filters (blocks.registerBlockType + editor.BlockEdit), no blocks.getSaveContent.extraProps — resolution happens exclusively in functions/canvas/render.php's render_block filter so editing a scene propagates without a re-save. Also renders a live CanvasRecipePreview of the picked scene plus a "Browse scenes by preview" Dropdown gallery (static single-frame thumbnails, to avoid opening one WebGL context per shader-based layer per scene simultaneously), fed by each scene's canvas_recipe REST field
│   │   │   │   └── index.tsx
│   │   │   ├── shared/                          # CanvasRecipePreview.tsx — editor-only live/static canvas renderer shared by controls/ (scene picker preview+gallery) and every layer-* block's edit.tsx (per-layer live preview instead of a plain text label); reuses the frontend src/scripts/canvas-background/registry.ts layerRegistry directly (framework-agnostic canvas/WebGL code, no WP-only deps) so editor and frontend render pixel-identically, with its own component-scoped rAF loop (animate=true) or single-frame draw (animate=false) rather than runtime.ts's global instance map, since that one assumes frontend-only DOM lifecycle (document.body MutationObserver) that doesn't fire correctly inside the block editor's iframe
│   │   │   ├── layer-aurora/                    # kt_canvas_scene-only layer block: speed/colorStart/colorEnd/opacity Inspector controls for a WebGL drifting, classic-simplex-noise aurora glow rising from the bottom edge, same context-loss-hardened pattern as layer-curved-rays — see src/scripts/canvas-background/layers/aurora.ts
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-blob/                      # kt_canvas_scene-only layer block: count/speed/color/radiusPct Inspector controls for a soft moving glow-blob; save() returns null (registered centrally via canvas-background/index.ts), attrs are only ever read by functions/canvas/scene.php's parse_blocks() scan, never rendered directly
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-curved-rays/               # kt_canvas_scene-only layer block: rayCount/speed/color/opacity Inspector controls for a WebGL bezier-curved pulsing ray effect (own offscreen <canvas>+shader, cached per-instance, context-loss-hardened — see src/scripts/canvas-background/layers/curved-rays.ts)
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-deep-field/                # kt_canvas_scene-only layer block: speed/intensity/tint Inspector controls for a looping, parallax-popping 4-plane star field over a drifting red/green/blue nebula backdrop, ported from a Shadertoy source whose gradient-noise hash used integer bitwise ops (`<<`/`^`/`>>`/`&`) unavailable in WebGL1/GLSL ES 1.00 — rewritten as a portable dot/sin/fract hash, verified by compiling the exact shader string through a real WebGLRenderingContext before shipping, same context-loss-hardened pattern as layer-curved-rays — see src/scripts/canvas-background/layers/deep-field.ts
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-floating-panels/           # kt_canvas_scene-only layer block: speed/colorStart (background glow)/colorEnd (panel tint)/opacity Inspector controls for a deep, glowing fbm-noise backdrop with 60 small rotating rectangles drifting and tumbling across it, ported from a Shadertoy source (one of the few WebGL1-portable as-is — no bitwise ops, no array-constructor syntax); the rectangle count is a fixed internal const int-loop bound rather than a dynamic uniform (not a layer-star-field-style adjustable control), since a uniform-driven loop count isn't portable across WebGL1 GPUs — see src/scripts/canvas-background/layers/floating-panels.ts
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-gradient/                  # kt_canvas_scene-only layer block: colorStart/colorEnd/angleDeg/speed Inspector controls for a background-gradient layer
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-grid-lines/                # kt_canvas_scene-only layer block: opacity/lineCount/color Inspector controls for a faint grid-line layer
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-hex-tiles/                 # kt_canvas_scene-only layer block: speed/zoom/color Inspector controls for a WebGL floor of raised hexagon tiles with faked soft shadows, ported from a CC0 Shadertoy source (array-constructor syntax and the round() builtin aren't available in WebGL1/GLSL ES 1.00, so lookup-table rotations were inlined and round() hand-rolled; color drives hue+saturation via rgb2hsv() while the original's two fixed lightness steps stay fixed), same context-loss-hardened pattern as layer-curved-rays — see src/scripts/canvas-background/layers/hex-tiles.ts
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-light-rays/                # kt_canvas_scene-only layer block: rayCount/speed/color/opacity Inspector controls for a WebGL fbm-noise light-rays effect (own offscreen <canvas>+shader, same context-loss-hardened pattern as layer-curved-rays — see src/scripts/canvas-background/layers/light-rays.ts)
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-nebula/                    # kt_canvas_scene-only layer block: speed/zoom/color/opacity Inspector controls for a WebGL procedural nebula sky — a 27-cell Voronoi search for star points (blackbody-temperature tinted) plus two reduced-to-5-octave fbm calls for cloud density, same context-loss-hardened pattern as layer-curved-rays — see src/scripts/canvas-background/layers/nebula.ts
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-neon-waves/                # kt_canvas_scene-only layer block: speed/intensity/color/opacity Inspector controls for a WebGL raymarched field of glowing, grayscale neon wave lines (10-step fixed-iteration raymarch loop), same context-loss-hardened pattern as layer-curved-rays — see src/scripts/canvas-background/layers/neon-waves.ts
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-noise/                     # kt_canvas_scene-only layer block: opacity/jitterAmount/grainSize Inspector controls for a grain/noise texture layer
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-orbit-trails/              # kt_canvas_scene-only layer block: speed/decay/color/opacity Inspector controls for a WebGL pulsing, color-cycling orbit with fading feedback trails — the only layer using a ping-pong framebuffer (two offscreen render targets swapped each frame) rather than a single-pass shader, see src/scripts/canvas-background/layers/orbit-trails.ts
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-pleiades/                  # kt_canvas_scene-only layer block: speed/exposure/tint Inspector controls for a slowly-orbiting 3D view of the real Pleiades star cluster (M45) — raymarched dust-cloud reflection nebula (24 steps × 7 illuminating stars), a galactic-coordinate Milky Way band, 5 parallax background star shells, and 20 individually-positioned/colored named stars from Gaia DR3 data; the heaviest of the 17 layers (~8ms/frame measured) but still well within budget. Ported from a Shadertoy source whose 20-element star catalog used `vec3[20](...)`/`float[20](...)` array-constructor syntax, unavailable in WebGL1/GLSL ES 1.00 — rewritten as plain global arrays populated by an initStars() call at the top of main(); the iMouse-driven interactive camera branch was dropped since this architecture has no mouse uniform (canvases are aria-hidden decorative backgrounds) — see src/scripts/canvas-background/layers/pleiades.ts
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-star-field/                # kt_canvas_scene-only layer block: layerCount/speed/color/opacity Inspector controls for a WebGL parallax depth-scrolling star field (own offscreen <canvas>+shader, same context-loss-hardened pattern as layer-curved-rays — see src/scripts/canvas-background/layers/star-field.ts)
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   ├── layer-sweep/                     # kt_canvas_scene-only layer block: speed/angleDeg/width/color Inspector controls for a diagonal light-sweep layer
│   │   │   │   ├── block.json
│   │   │   │   └── edit.tsx
│   │   │   └── layer-warp-field/                # kt_canvas_scene-only layer block: speed/density/color/opacity Inspector controls for a procedural, slowly-rotating 3D star field with a breathing zoom (own offscreen <canvas>+shader, same context-loss-hardened pattern as layer-curved-rays — see src/scripts/canvas-background/layers/warp-field.ts)
│   │   │       ├── block.json
│   │   │       └── edit.tsx
│   │   ├── category-header-dynamic/            # dynamic block (render.php, ServerSideRender preview, no attributes) wrapping kotlinskidev_render_category_header_fresh_per_language() (functions/blog-topic-manager.php), placed in templates/category.html — see blog-topics-grid-dynamic/ above for why this folder-based form replaced a bare PHP-only register_block_type()
│   │   │   ├── block.json
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── category-posts-grid-dynamic/        # dynamic block (render.php, ServerSideRender preview) wrapping kotlinskidev_render_category_posts_grid_fresh_per_language() (functions/blog-topic-manager.php), placed in templates/category.html — see blog-topics-grid-dynamic/ above for why this folder-based form replaced a bare PHP-only register_block_type(). Cards are the shared kt-post-card-grid (src/styles/post-card.scss, same minmax(21.875rem) pattern as blog-topics-grid-dynamic/search-results-dynamic but a fixed repeat(3, 1fr) at $breakpoint-large so 1-2 actual cards still size to exactly a third of the row instead of stretching) via functions/post-card-renderer.php's kotlinskidev_render_post_card(), replacing an old inline-styled one-off card. A "Card Hover Effects" panel (cardHoverBackgroundColor, blurOtherCards/blurAmount) mirrors blog-topics-grid-dynamic's own, via functions/card-hover-style-vars.php's shared kotlinskidev_build_card_hover_style_vars()
│   │   │   ├── block.json
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── certificate/                        # dynamic block (render.php, ServerSideRender preview) — certificateId (post combobox over kt_certificate) + layout (badge-grid/feature-cards/compact-strip, same 3 options as certificates-grid-dynamic) attributes, plus per-instance secondaryTextColor/accentColor (ColorGradientControl, "Card Colors" panel) overriding the issuer/issued-date/verify-link/date-pill text colors that otherwise inherit the block's own has-{slug}-color utility class (which carries !important and would otherwise beat any Styles-panel text color); also the one ServerSideRender/dynamic-preview block position-z-index-controls is carved out for (kotlinskidevPosition/kotlinskidevZIndex declared explicitly below, same REST-schema reason as hover-animation-controls), since a certificate card is a common host for an absolutely-positioned canvas-background layer and needs its own Advanced-tab Position/z-index control available too; embeds one certificate's badge/issuer/link, edited once on the certificate post and propagated to every embed; full color/spacing/border/typography supports (declared under both "border" and the legacy "__experimentalBorder" key — this site's installed WP 7.1 core only reads the latter for server-side render, confirmed by probing wp_has_border_feature_support() directly) so editors can restyle the card from the native Styles panel; also the one ServerSideRender/dynamic-preview block hover-animation-controls is enabled on — block.json declares its hoverAnimation/hoverBackgroundColor/hoverTextColor/hoverBorderColor/etc. attributes explicitly, since the REST block-renderer schema used by ServerSideRender 400s on any attribute the block's own block.json doesn't declare. Other ServerSideRender/dynamic-preview blocks (article-card, project-card, city-grid, city-map, the *-dynamic blocks) stay excluded from this and several other cross-cutting filters (responsive-width/height/spacing/order, link-hover-effects, scroll-animations, background-effects-controls, active-link-state, scroll-section-pin-boundary) for the same reason — each would need the same block.json schema treatment before its filter could be re-enabled
│   │   │   ├── block.json
│   │   │   ├── edit.tsx                        # Inspector certificate picker + Layout select + ServerSideRender preview
│   │   │   ├── index.tsx
│   │   │   ├── panel.tsx                       # PluginDocumentSettingPanel on the kt_certificate edit screen — "Fetch details" button posts to admin-ajax (kotlinskidev_fetch_certificate_badge) for a pasted Credly/Accredible URL, pre-fills title/featured image/meta; all fields stay editable for a manual PDF-sourced certificate
│   │   │   └── render.php
│   │   ├── certificates-grid-dynamic/          # dynamic block (render.php, ServerSideRender preview) — layout attribute (badge-grid/feature-cards/compact-strip) + viewAllUrl (compact-strip only), wraps kotlinskidev_render_certificates_grid() (functions/certificate.php) which queries every published kt_certificate post; replaces the 3 certificates-*.php patterns' old hardcoded PHP arrays
│   │   │   ├── block.json
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── city-grid/                          # dynamic block (block.json + render.php + edit.tsx, ServerSideRender preview) — columnsDesktop/columnsTablet/columnsMobile + gridGap ("City Grid Layout" panel) plus per-card linkTextColor/cardBackgroundColor/cardBorderColor/cardBorderWidth/cardBorderRadius/cardPadding ("City Card Style" panel); cards themselves still come from functions/service-locations.php's WP_Query over service_location posts. Declares real color/typography/spacing/dimensions supports so the native Styles panel (Color, Typography, Dimensions) works like any core block — render.php merges them via get_block_wrapper_attributes(). Also declares textGradient explicitly, same reason as certificate/article-card/project-card: the text-gradient editor extension (src/blocks/text-gradient/) injects that attribute into every block with color-text support, and ServerSideRender's block-renderer REST call 400s on any attribute the block's own block.json doesn't declare. Still listed in @utils/dynamic-preview-blocks.ts so the *other* cross-cutting filters (hover-animation-controls, responsive-width/height/spacing/order, etc.) stay excluded from it for the same reason
│   │   ├── city-local-content/                 # kotlinskidev/city-local-content — dynamic block (block.json + render.php + index.tsx placeholder edit + style.scss) with a section attribute (intro/faq/nearby) rendering the per-city fields from functions/service-location-local-content.php; outputs nothing when empty
│   │   │   └── index.tsx
│   │   ├── clip-to-radius/                     # extension: "Clip content to this block's border radius" toggle on core/group, adding has-clipped-corners (overflow:hidden) so a child's own background (e.g. a hover background color) gets masked to the group's Border-panel radius without tracking which child ends up in a corner at any breakpoint
│   │   │   └── index.tsx
│   │   ├── contact-card/                       # extension: "Gap between fields" range control for the PHP-only kotlinskidev/contact-card dynamic block (functions/contact-card.php), applied as a --kt-contact-card-gap CSS custom property
│   │   │   └── index.tsx
│   │   ├── contact-detail/                     # kotlinskidev/contact-detail — dynamic block rendering one field (address/phone/email/hours) from kotlinskidev_get_contact_info() (functions/contact-card.php), for placing individually in layouts like the footer instead of the whole kt-contact-card grid; phone/email reuse kotlinskidev_render_protected_contact_field()
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default attributes
│   │   │   ├── edit.tsx
│   │   │   ├── index.ts
│   │   │   └── render.php
│   │   ├── contact-form/                       # contact-form-ts/form — contact form + CAPTCHA, posts to admin-post.php
│   │   │   ├── block.json
│   │   │   ├── index.stories.tsx               # Storybook: renders the named Edit export with block.json's default attributes
│   │   │   ├── index.tsx
│   │   │   ├── init.attachments.test.ts        # Jest: attachment picker validation (count, size, extension), remove button, submit blocking
│   │   │   ├── init.ts                         # viewScript: fires form_start (GA4) on first focusin into .contact-form-ts, once; refreshes the cached form nonce via admin-ajax on load and before a stale submit
│   │   │   ├── render.php                      # also fires generate_lead/form_error (GA4) inline via window.kotlinskiAnalytics on the contact-success/contact-error redirect
│   │   │   └── style.scss
│   │   ├── content-block/                      # resolves a wp_block reusable post by slug (Polylang-aware)
│   │   │   ├── block.json
│   │   │   ├── index.stories.tsx                   # Storybook: renders the named Edit export with block.json's default attributes
│   │   │   ├── index.test.tsx
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── content-tabs/                       # nav-link strip + dynamic content-panel switcher
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default attributes + a placeholder clientId
│   │   │   ├── edit.tsx
│   │   │   ├── active-tab-block-props.ts           # pure builders of the active-tab class list and CSS variables
│   │   │   ├── active-tab-style-panel.tsx          # editor: Active Tab Style inspector panel
│   │   │   ├── animations-panel.tsx                # editor: Animations inspector panel
│   │   │   ├── content-tabs-attributes.ts          # ContentTabsAttributes, NavGap and shared edit prop types
│   │   │   ├── panel-switch.ts                     # frontend: panel swap and fade transition, card reveal
│   │   │   ├── position-panel.tsx                  # editor: nav position and gap inspector panel
│   │   │   ├── tabs-template.ts                    # InnerBlocks allowed blocks and default tabs template
│   │   │   ├── use-active-tab.ts                   # editor hook: active tab synced with the block selection
│   │   │   ├── use-dual-value-color-change.ts      # editor hook: ColorGradientControl color/gradient clear guard
│   │   │   ├── save.tsx
│   │   │   ├── index.ts
│   │   │   ├── init.ts                         # frontend click/keyboard (WAI-ARIA tabs) behavior
│   │   │   ├── portal-context.tsx              # React Context carrying nav/panels slot DOM nodes + active item id
│   │   │   ├── render.php
│   │   │   ├── style.scss
│   │   │   ├── item/                           # repeatable: bundles one nav-link + arbitrary panel content
│   │   │   │   ├── block.json
│   │   │   │   ├── edit.tsx
│   │   │   │   ├── save.tsx
│   │   │   │   └── render.php
│   │   │   └── nav-link/                       # the clickable tab label, full native styling supports
│   │   │       ├── block.json
│   │   │       ├── edit.tsx
│   │   │       ├── save.tsx
│   │   │       └── render.php
│   │   ├── copyrights/                         # footer copyright/year text
│   │   │   ├── block.json
│   │   │   ├── index.stories.tsx               # Storybook: renders the named Edit export (no attributes — ServerSideRender-only)
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── cover-lazy-loading/                 # extension: registers the legacy kotlinskidevSkipLazy attribute only, so unmigrated content survives until the above-fold extension maps it
│   │   ├── cover-video-controls/               # extension: "Video background" panel on core/cover with video (autoplay, loop, pause when offscreen, reveal content after video ends, fit cover to video aspect ratio)
│   │   ├── responsive-media/                   # extension: shared "Responsive media" panel (panel.tsx) with tablet/mobile slots on every block listed in blocks.json (image, cover, video, hero-carousel-slide, device-frame); blocks.json is the one registry read by both JS and PHP
│   │   │   └── index.tsx
│   │   ├── custom-css-vars/                    # extension: dynamic name/value CSS-custom-property repeater, scoped to kotlinskidev/icon + core/image (SVG theming, e.g. a multi-color logo referencing var(--logo-icon-bg) etc. in its own fill/stroke attributes)
│   │   │   └── index.tsx
│   │   ├── device-frame/                       # desktop/tablet/phone bezel chrome around one MediaUpload image/GIF/SVG/video, locked to an aspect-ratio (per-device default or an override), fit cover; render.php skips output entirely with no image set. Per-breakpoint width comes from the theme's existing sitewide "Responsive Width" panel (functions/responsive-width.php, src/blocks/responsive-width/) — not block-specific, works here with zero extra code since device-frame isn't in @utils/dynamic-preview-blocks' exclusion list. .kt-device-frame's own default width:100% rule is scoped to :not(.kt-has-responsive-width) so it can never fight the sitewide panel's rules regardless of stylesheet load order (critical.css, holding .kt-has-responsive-width, inlines before main.css, holding .kt-device-frame — same specificity would otherwise let main.css always win). GIF/SVG work for free (wp_get_attachment_image() handles GIF natively; SVG gets auto-inlined by the sitewide functions/svg-support.php filter). Video needed real branching: render.php checks get_post_mime_type() and switches to a muted/loop/autoplay <video> tag (with the attachment's own Poster Image if set) instead of wp_get_attachment_image(); edit.tsx mirrors this via useSelect(getMedia) to read the already-selected attachment's mime_type for the editor preview. A "Position style" Select (None/Angled/Overlap/Faded Window/Peek Top, writes positionStyle → kt-device-frame--{value}) replaces hand-typing the modifier into Additional CSS Class(es) — fully backward-compatible, since WP's own className mechanism still applies the class identically either way, so pre-existing pages using a manual className keep rendering unchanged. A "Keep effect on mobile" toggle (keepEffectOnMobile, only shown for angled/overlap) writes kt-device-frame--mobile-preserve, which project-showcase-patterns.scss's mobile flatten rules :not()-exclude — lets an editor choose per-instance whether the angled/overlap effect survives on narrow screens instead of always flattening. A FocalPointPicker (objectPosition, shown once an image/video is set) writes a sanitized "X% Y%" object-position inline style directly onto the <img>/<video> tag — render.php validates it with a strict regex rather than trusting the stored value, since this is user-editable content. Loading is controlled by the shared "Above the fold" toggle (kotlinskidevAboveFold, legacy loading/fetchPriority attrs still honoured): eager frames set src immediately and claim the page's single high-priority slot, lazy video frames print data-src and are started by init.ts's IntersectionObserver (200px margin). A "Media Behavior" panel's "Expand on click" toggle (enableLightbox) wraps the media in a trigger button reusing the theme's existing .kt-modal infrastructure — see functions/device-frame-lightbox.php
│   │   │   ├── block.json
│   │   │   ├── devices.ts                      # shared DEVICE_ASPECT_RATIOS/DEVICE_PLACEHOLDERS map, keyed by device
│   │   │   ├── edit.tsx
│   │   │   ├── index.ts
│   │   │   └── render.php
│   │   ├── equal-height-columns/               # extension: "Equal height" toggle — core/columns stretches each column's direct child to fill the tallest column; a core/group with a grid layout stretches each grid item to fill its row (class baked into saved static HTML via blocks.getSaveContent.extraProps)
│   │   │   ├── index.test.tsx
│   │   │   └── index.tsx
│   │   ├── faq-layout/                         # extension: Advanced-tab "FAQ columns behavior" (default grid / independent columns + count) for core/group wrapping core/details
│   │   ├── feature-card-canvas/                # nextjs.org-style animated canvas illustration for feature cards (browser-stream, node-tree, dot-image-stack, chart-growth) — palette-driven via CSS variables, eased hover/focus progress on the parent .kt-feature-card, IO-gated lazy runtime chunk, reduced-motion aware
│   │   │   ├── animation-loop.ts               # shared requestAnimationFrame loop, draw step and reduced-motion/Stop-animations handling for every mounted canvas
│   │   │   ├── canvas-instance.ts              # Instance type for one mounted canvas
│   │   │   ├── input-binding.ts                # hover, focus and in-view input wiring that drives each canvas's target; on touch it follows the card's is-in-view-hover highlight and keeps one canvas active until the next takes over or it leaves the viewport
│   │   │   ├── input-binding.test.ts           # touch activation hand-over between canvases
│   │   │   ├── variants/live.ts                # live-phase helpers (liveWeight, seconds, wave, pulse) for variants that keep animating while active, driven by DrawContext.elapsed
│   │   │   └── index.tsx
│   │   ├── gallery-lightbox/                   # image/video gallery with lightbox + mobile media variant
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: interactive editor placeholder (thumbnail + count badge) via useInteractiveAttributes()
│   │   │   ├── edit.tsx
│   │   │   ├── add-media-button.tsx                # editor: MediaUpload-backed add/add-more button
│   │   │   ├── editor-preview.tsx                  # editor canvas: empty placeholder or first-media trigger preview
│   │   │   ├── gallery-data.ts                     # frontend: media/settings types, mobile breakpoint, data-attribute parsing
│   │   │   ├── gallery-media.ts                    # editor: attribute/media types and media-library selection merge
│   │   │   ├── lightbox-modal.ts                   # frontend: opens the modal, loads Swiper, wires closing and focus restore
│   │   │   ├── media-panel.tsx                     # editor: Media inspector panel (images, lock height, mobile media)
│   │   │   ├── media-sidebar-grid.tsx              # editor: thumbnail grid with remove buttons
│   │   │   ├── modal-html.ts                       # frontend: builds the lightbox modal HTML (slides and navigation)
│   │   │   ├── slide-media.ts                      # frontend: active slide video pause/play and zoom attach
│   │   │   ├── trigger-sync.ts                     # frontend: keeps the trigger thumbnail and count in sync with the active slide
│   │   │   ├── video-options-panel.tsx             # editor: Video Options inspector panel
│   │   │   ├── index.tsx
│   │   │   ├── init.ts                         # exports initGalleryLightbox (was module-local) so save.stories.tsx can mount the real lightbox; fires lightbox_open/lightbox_navigate (GA4) via scripts/track-event.ts
│   │   │   ├── save.stories.tsx                # Storybook: real click-to-open lightbox (live Swiper) via createPortal + initGalleryLightbox() — hand-built markup twin of Save, not real useBlockProps.save() (same crash class as banner-carousel)
│   │   │   ├── save.tsx
│   │   │   └── style.scss
│   │   ├── google-maps/                        # googlemaps/google-maps-block — Google Maps embed
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default attributes
│   │   │   ├── edit.tsx
│   │   │   ├── index.ts
│   │   │   ├── init.test.ts
│   │   │   ├── init.ts                         # frontend: removes the consent placeholder and reveals Reset View on Complianz marketing consent; "Cookie settings" clicks .cmplz-manage-consent
│   │   │   ├── render.php                      # includes the static consent placeholder card
│   │   │   └── style.scss
│   │   ├── group-divider/                      # extension: "Divider Lines" toggle on core/group, adding has-divider-between-y (vertical stack, border-top) or has-divider-between-x (flex row, border-left) depending on the group's own layout.type/orientation; inherits the group's own Border panel color/width via CSS `inherit` rather than a separate color picker, so it can't desync from it. Reliable for a single column/row — not a responsive multi-column auto-fill grid, which has no CSS concept of "first row" without a fixed columnCount; collaborations-hairline-grid.php keeps its own background-color + 1px blockGap technique for that case instead
│   │   ├── group-link/                         # extension: makes a whole core/group clickable/keyboard-activatable via a picked URL, without hijacking clicks on nested links/buttons/form fields
│   │   ├── overlay-link-controls/              # extension: "Overlay link" panel on core/button toggling kt-overlay-link and kt-overlay-link--label-hidden
│   │   │   └── index.tsx
│   │   ├── hero-carousel/                      # full-bleed hero/Swiper carousel, image or video background
│   │   │   ├── slide/
│   │   │   │   ├── block.json
│   │   │   │   ├── edit.tsx
│   │   │   │   ├── background-panel.tsx            # editor: slide Background inspector panel
│   │   │   │   ├── media-controls.tsx              # editor: MediaPickerButton / RemoveMediaButton
│   │   │   │   ├── slide-attributes.ts             # HeroSlideAttributes + edit props types
│   │   │   │   ├── render.php
│   │   │   │   └── save.tsx
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default attributes
│   │   │   ├── edit.tsx
│   │   │   ├── autoplay-hover-pause.ts             # pauses autoplay on hover/focus/press/consent dialog
│   │   │   ├── deferred-start.ts                   # whenPageSettled/whenInteractedOrIdle/yieldToMain scheduling helpers
│   │   │   ├── hero-carousel-attributes.ts         # HeroCarouselAttributes + edit props types
│   │   │   ├── hero-editor-nav.tsx                 # editor-only arrows/counter/pagination
│   │   │   ├── hero-slides-panel.tsx               # editor: Slides inspector panel (sidebar thumbnails, add/remove)
│   │   │   ├── hero-swiper.ts                      # HeroSwiper type + data-carousel-settings parsing
│   │   │   ├── pending-navigation.ts               # records clicks before Swiper loads and replays them
│   │   │   ├── slide-video.ts                      # slide video/poster preparation and play/pause lifecycle
│   │   │   ├── tallest-slide-height.ts             # sets min-height to the tallest slide content on load/resize
│   │   │   ├── use-hero-slides.ts                  # editor hook: slides, active slide, add/remove
│   │   │   ├── index.ts
│   │   │   ├── alpha-canvas.ts                  # iOS WebKit only: draws the hidden alpha <video> to a 480px canvas (poster as background until the first frame) because iOS composites the video layer opaque
│   │   │   ├── alpha-canvas.test.ts
│   │   │   ├── video-first-frame.ts             # iOS WebKit only: keeps an opaque slide video at opacity 0 with the poster painted behind it until requestVideoFrameCallback reports the first frame (stops the black frame + native spinner at video start)
│   │   │   ├── video-first-frame.test.ts
│   │   │   ├── init.ts
│   │   │   ├── render.php
│   │   │   ├── save.tsx
│   │   │   └── style.scss
│   │   ├── holder/                             # single grid cell, parent-locked to simple-grid
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with no props
│   │   │   ├── edit.tsx
│   │   │   ├── render.php
│   │   │   └── save.tsx
│   │   ├── hover-animation-controls/           # extension "Hover Effects": ~13 canned hover animation classes, combinable transform effects (hoverAnimationExtra), start/end opacity fade, background/text/border hover color (alpha-capable); also enabled for kotlinskidev/certificate (block.json declares the attributes so the REST block-renderer schema accepts them)
│   │   │   ├── __snapshots__/
│   │   │   ├── filter.characterization.test.tsx    # Jest characterization: registration, saved extraProps and editor wrapper snapshots across a block matrix
│   │   │   ├── hover-attributes.ts                 # attribute definitions and excluded-block list
│   │   │   ├── hover-options.ts                    # animation option lists
│   │   │   ├── hover-panel.tsx                     # Hover Effects inspector sections
│   │   │   ├── hover-save-props.ts                 # saved class and --hover-* style builder
│   │   │   ├── index.test.tsx
│   │   │   ├── index.tsx
│   │   │   └── use-pending-color-change.ts         # ColorGradientControl clear-after-pick guard
│   │   ├── icon/                               # standalone SVG icon block — Media Library picker, size/color/aria-label, renders via kotlinskidev_inline_nav_icon()
│   │   ├── icon-extension/                     # extension: leading icon for kotlinskidev/button, kotlinskidev/nav-link, core/button, core/navigation-link, core/navigation-submenu
│   │   │   └── index.tsx
│   │   ├── image-filter-color/                 # extension: Filter Color dropdown (options sourced from theme.json's settings.custom.imageFilterColors, e.g. Black/White/Adaptive) + "reveal original color on hover" toggle on core/image; resolves per-instance via --kt-filter-color-light/-dark inline custom properties (src/styles/filter-color.scss), so a new theme.json preset needs no SCSS change
│   │   │   └── index.tsx
│   │   ├── image-grow-fill/                    # extension: bridges a native WP gap — core/image's Layout panel Fit/Grow/Fixed options (style.layout.selfStretch/flexSize) only resize the figure's flex-item slot, never the <img> itself, since these are two unrelated WP mechanisms. Reads those same native attributes at save time and adds has-self-stretch-fill ("Grow") or has-self-stretch-fixed + --kt-self-stretch-width ("Fixed"), which image-grow-fill.scss uses to force the img's own width !important (needed since core's own width-attribute inline style otherwise always wins) — no new attribute/UI of our own, purely reacts to the existing native control
│   │   │   └── index.tsx
│   │   ├── image-hover-overlay/                # extension: adds a heading/description hover-reveal overlay + color pickers to core/image
│   │   │   └── index.tsx
│   │   ├── language-panel/                     # Polylang language switcher trigger + dropdown — render.php applies kotlinskidev_nav_reveal_class_and_style() directly onto .kt-lang-panel__modal, and kotlinskidev_stagger_reveal_items() onto the "Wybierz język:" label + each Polylang-rendered li (markers wp-block-kotlinskidev-nav-paragraph, wp-block-navigation-item) so the label and every language option stagger-fade in as one sequence (functions/nav-reveal-render.php)
│   │   │   ├── block.json
│   │   │   ├── index.stories.tsx               # Storybook: renders LanguagePanelEdit via buildEditProps() (full BlockEditProps shape)
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── link-hover-effects/                 # extension: opt out of global link hover styling per block
│   │   │   └── index.tsx
│   │   ├── load-more/                          # extension: "Load More" toggle for core/group — one Inspector panel with items-to-show count, button label, and button style (position, colors, border, hover colors, underline) via style-controls.tsx; revealed items via src/scripts/load-more.ts reading functions/load-more.php's data attributes
│   │   │   ├── index.test.tsx
│   │   │   ├── index.tsx
│   │   │   ├── style-controls.tsx
│   │   │   └── types.ts
│   │   ├── marquee/                            # parent/item pair — continuously scrolling row of technology/skill items, direction configurable (normal/reverse); pure CSS @keyframes animation on .kt-marquee__track (translateX 0 to var(--kt-marquee-shift), speed via --kt-marquee-duration), not a carousel library — a Swiper-based continuousAutoplay implementation was tried first and replaced after repeated loop-boundary/stall bugs proved structural to forcing a slide library into a continuous-ticker role. render.php renders $content once; init.ts clones that single real set at runtime (cloneNode, not innerHTML) until the track is wide enough that one repeat unit alone covers the container — a fixed "duplicate once, shift -50%" technique (tried first) only stays seamless when one unit ≥ container width, confirmed broken live on a short item list in a near-full-width section (and cross-checked against wolanski-web.pl's own reference marquee, which repeats its 11-item set 5× for the same reason) — capped by a lifetime MAX_CLONE_ITERATIONS budget shared across the initial measurement and every later ResizeObserver-triggered top-up; every clone beyond the first real set is marked aria-hidden/non-tabbable, and every image (real + cloned) forced to loading="eager" so a late lazy-load can't desync one repeat's width from another (the icons' own fixed CSS size already prevents this too — belt-and-suspenders). Hover/focus/press/kt-modal-open toggle an .is-paused class (animation-play-state) via JS event listeners, not CSS :hover/:focus-within — needed so a kt-modal's own close-time refocus of the trigger (modal-manager.ts) can be explicitly overridden rather than leaving the marquee stuck paused, with a scroll-triggered fallback resume as a second line of defense; clicking an item with a configured modal opens that item's own kt_modal CPT post via data-kt-modal-target (functions/modals.php's generic system, not functions/marquee.php's older #kt-modal-marquee shell, which nothing currently targets)
│   │   │   ├── block.json
│   │   │   ├── edit.test.tsx
│   │   │   ├── edit.tsx
│   │   │   ├── marquee-attributes.ts               # MarqueeAttributes + edit props types
│   │   │   ├── marquee-clones.ts                   # clone budget, seamless loop growth, clone tabbability
│   │   │   ├── marquee-panel.tsx                   # editor: Marquee inspector panel
│   │   │   ├── marquee-pause.ts                    # hover/focus/press/modal pause wiring (is-paused class)
│   │   │   ├── use-marquee-items.ts                # editor hook: item count, add/remove last item
│   │   │   ├── index.test.ts
│   │   │   ├── index.ts
│   │   │   ├── init.ts                         # viewScript: click-to-populate the shared modal shell before modal-manager.ts's own document click listener opens it (both run synchronously within the same click event, so listener order doesn't matter)
│   │   │   ├── item/
│   │   │   │   ├── block.json
│   │   │   │   ├── edit.test.tsx
│   │   │   │   ├── edit.tsx
│   │   │   │   └── render.php
│   │   │   ├── render.php
│   │   │   ├── save.test.tsx
│   │   │   ├── save.tsx
│   │   │   └── style.scss
│   │   ├── modal-settings-panel/                # PluginDocumentSettingPanel for the kt_modal post type — size (small/medium/large/full), enqueued only on kt_modal edit screens
│   │   │   └── index.tsx
│   │   ├── modal-trigger/                      # extension: adds opensInModal + modalId to kotlinskidev/button, kotlinskidev/nav-link, core/button, core/navigation-link, core/navigation-submenu
│   │   │   ├── index.stories.tsx                   # Storybook: InspectorControls story renders the real kotlinskidev/button through RealBlockEdit, so the real editor.BlockEdit filter (this module's own addFilter) fires naturally and the Modal panel actually shows in the sidebar; Frontend story exercises real click-to-open via initModalManager() against functions/modals.php's exact modal-shell markup
│   │   │   ├── index.test.tsx
│   │   │   └── index.tsx                           # withModalTriggerControls (editor.BlockEdit HOC) now exported
│   │   ├── model-viewer/                       # interactive .glb model, click-to-toggle via THREE.AnimationMixer + optional drag-to-rotate (OrbitControls) + auto-detected screen-text texture swap, IO-gated + WebGL-feature-detected dynamic import() of a three.js runtime chunk kept out of every other bundle
│   │   ├── nav-banner/                         # nav-scoped: image+heading+description+CTA for mega-menu panels
│   │   │   ├── block.json
│   │   │   ├── render.php
│   │   │   └── index.stories.tsx               # Storybook: Default (mock image via mock-assets.ts) + Empty (placeholder state)
│   │   ├── nav-content/                        # shared editor bundle for nav-banner/image/link/paragraph — all 4 Edit components + attribute interfaces now exported so each block's own folder can import and story them independently
│   │   │   ├── index.tsx                       # registers the four nav-* blocks and re-exports their Edit components and attribute types
│   │   │   ├── editor-controls.tsx
│   │   │   ├── nav-paragraph-edit.tsx
│   │   │   ├── nav-image-edit.tsx
│   │   │   ├── nav-banner-edit.tsx
│   │   │   ├── nav-link-edit.tsx
│   │   │   └── types.ts
│   │   ├── nav-image/                          # nav-scoped: plain (optionally linked) image
│   │   │   ├── block.json
│   │   │   ├── render.php
│   │   │   └── index.stories.tsx               # Storybook: Default (mock image) + Empty (placeholder state)
│   │   ├── nav-language-panel/                 # nav-scoped sibling of language-panel — same Edit component, registered under a second block name; Storybook coverage lives in language-panel/index.stories.tsx, no separate story needed
│   │   │   ├── block.json
│   │   │   └── render.php
│   │   ├── nav-link/                           # nav-scoped styled link/menu-item, independent color/gradient
│   │   │   ├── block.json
│   │   │   ├── render.php
│   │   │   └── index.stories.tsx               # Storybook: interactive label/URL via useInteractiveAttributes()
│   │   ├── nav-paragraph/                      # nav-scoped free-text paragraph, gradient/color-clip text
│   │   │   ├── block.json
│   │   │   ├── render.php
│   │   │   └── index.stories.tsx               # Storybook: interactive content via useInteractiveAttributes()
│   │   ├── nav-popular-pages/                  # nav-scoped sibling of popular-pages
│   │   │   ├── block.json
│   │   │   └── render.php
│   │   ├── nav-reveal-animation/               # extension: "Reveal on Menu Open" Inspector panel (fade/flip/appear type, free-ms delay, distance). core/navigation-link/-submenu, kotlinskidev/nav-*, social-section, search-panel + language-panel are name-scoped (architecturally/by-design nav-or-dropdown-only); the general-purpose kotlinskidev/button is additionally gated on having a core/navigation ancestor (getBlockParentsByBlockName) so the panel never shows on an unrelated page. Triggers off the kt:nav-panel-open/-close custom events (dispatched by hamburger.ts/mega-menu.ts/dropdown-panel.ts) instead of IntersectionObserver
│   │   │   ├── __snapshots__/
│   │   │   ├── filter.characterization.test.tsx    # Jest characterization: registration, saved extraProps and editor wrapper snapshots across a block matrix
│   │   │   ├── index.test.tsx
│   │   │   ├── index.tsx
│   │   │   ├── nav-reveal-attributes.ts            # scoped block lists, attribute definitions, saved class/style builder
│   │   │   └── nav-reveal-panel.tsx                # Reveal on Menu Open inspector panel
│   │   ├── nav-search-panel/                   # nav-scoped sibling of search-panel
│   │   │   ├── block.json
│   │   │   └── render.php
│   │   ├── navigation/                         # full replacement for core/navigation — mega-menu + mobile overlay. showHamburgerBorder adds kt-hamburger-border (border around the hamburger icon, same for desktop and mobile placements); hideAccordionDividers (same "overlayMenu: always" section) adds kt-hamburger-no-dividers, stripping the divider lines between hamburger-panel accordion items (top-level and nested) without touching content or expand/collapse. blurInactiveLinks/blurAmount/blurIncludeUtility live together in their own "Blur Inactive Links on Hover" Inspector panel (overlayMenu:never + displayMode:mega only): blurInactiveLinks adds kt-mega-nav--blur-siblings to the inline mega bar, blurAmount sets --kt-blur-amount via shared/blur-amount-control.tsx's preset picker, blurIncludeUtility adds kt-mega-nav--blur-include-utility to also blur search/language items (default: dropdown links only) — all default off, one-click revertible toggles
│   │   │   ├── block.json
│   │   │   ├── index.stories.tsx               # Storybook: renders the named Edit export with block.json's default attributes
│   │   │   ├── index.tsx
│   │   │   ├── bar-background.ts                # palette slug <-> colour mapping for the bar "Bar background while loading" control (barSolidBackground)
│   │   │   ├── bar-background.test.ts
│   │   │   ├── navigation-options.ts           # select option lists + visibility class map
│   │   │   ├── navigation-panels.tsx           # NavigationPanel and BlurPanel inspector panels
│   │   │   ├── navigation-types.ts             # NavigationAttributes and option unions
│   │   │   ├── nav-icon-filter.tsx
│   │   │   └── render.php
│   │   ├── not-found-dynamic/                  # dynamic block (render.php, ServerSideRender preview, no attributes) rendering the 404 hero — inline SVG 404 graphic (gradient numerals, window frame, fixed viewBox), one h1.kt-not-found__title, message paragraph and a wp-block-button homepage link — with msgids translated at request time (not frozen by the pattern cache); placed in templates/404.html above popular-content-dynamic; styled by src/styles/not-found.scss
│   │   ├── offer-table/                        # dynamic block (render.php, ServerSideRender preview) — offerKey attribute only, renders a table of the offer's variants (price, duration, scope) from kt_offer
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default attributes
│   │   │   ├── edit.tsx                        # Inspector offer picker + ServerSideRender preview
│   │   │   ├── index.test.ts
│   │   │   ├── index.ts
│   │   │   └── render.php
│   │   ├── other-topics-dynamic/               # dynamic block (render.php, ServerSideRender preview) wrapping kotlinskidev_render_other_topics_fresh_per_language() (functions/blog-topic-manager.php), placed in templates/category.html — see blog-topics-grid-dynamic/ above for why this folder-based form replaced a bare PHP-only register_block_type(). Its 4 category cards now reuse blog-topics-grid-dynamic's exact kt-blog-topics-grid__card markup via functions/topic-card-renderer.php's kotlinskidev_render_topic_card(), replacing an old inline-styled one-off card. Same "Card Hover Effects" panel as blog-topics-grid-dynamic, writing the same --kt-blog-topics-grid-card-hover-bg var (functions/card-hover-style-vars.php) since it shares that block's card markup
│   │   │   ├── block.json
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── parallax/                           # extension: parallax background-scroll toggle + Intensity slider (0-30, default 15) for core/cover
│   │   │   └── index.tsx
│   │   ├── popular-content-dynamic/            # dynamic block (render.php, ServerSideRender preview) wrapping kotlinskidev_render_popular_content_fresh_per_language() (functions/search-page-dynamic-blocks.php), placed standalone in templates/page-search.html and nested inside search-results-dynamic's empty-query fallback on templates/search.html — see blog-topics-grid-dynamic/ above for why this folder-based form replaced a bare PHP-only register_block_type(). Cards are the shared kt-post-card-grid (functions/post-card-renderer.php's kotlinskidev_render_post_card(), with a button_label override so pages say "View Page" instead of "Read Article") rather than an old inline-styled one-off card. Same "Card Hover Effects" panel (cardHoverBackgroundColor, blurOtherCards/blurAmount via the shared BlurAmountControl) as the other grids, writing --kt-post-card-grid-card-hover-bg/--kt-blur-amount and a has-blur-siblings class to reuse post-card.scss/blur-siblings.scss's existing selectors. No longer also renders the Recently Viewed section inline — that's its own recently-viewed-dynamic/ block now (see below), for independent Inspector controls
│   │   ├── popular-pages/                      # most-viewed pages list, Yoast-noindex-filtered
│   │   │   ├── block.json
│   │   │   ├── index.stories.tsx               # Storybook: renders PopularPagesEdit via buildEditProps() (full BlockEditProps shape)
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── position-z-index-controls/          # extension: Advanced-tab Position (static/relative/absolute/sticky) + Stacking order (z-index, below/0-5) selects, registering kotlinskidevPosition/kotlinskidevZIndex attributes and live editor.BlockListBlock canvas-preview classes on every non-dynamic-preview block, plus kotlinskidev/certificate specifically (its only carved-out dynamic-preview block, same pattern as hover-animation-controls — needs the attributes declared explicitly in certificate/block.json too, for ServerSideRender's REST schema); the actual kt-position-*/kt-z-* class (src/styles/position-utilities.scss) is applied frontend-side by functions/position-z-index.php's render_block filter, which runs uniformly for static and dynamic blocks alike, so no blocks.getSaveContent.extraProps is needed here
│   │   ├── pricing-cards/                      # parent/item pair (mirrors process-steps/scroll-section-item) — side-by-side pricing tiers, editors add/remove via sidebar "+ Add Tier"/"Remove Last Tier"; per-card "featured" toggle adds a floating badge + accent border/glow, with its own font-size + color/gradient controls scoped to just the badge span (not native block supports, which would leak onto the card's other text); card content is unrestricted InnerBlocks (feature bullets are stacked kotlinskidev/translated-text blocks, not core/list, so each line stays per-language translatable); cards stretch equal-height with the CTA pinned to the bottom via margin-top:auto, stack vertically under $breakpoint-mobile; parent uses useInnerBlocksProps() (not <InnerBlocks/>) so the editor's 3-column row matches the frontend exactly
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with a placeholder clientId (no attributes prop)
│   │   │   ├── edit.tsx
│   │   │   ├── edit.test.tsx
│   │   │   ├── index.test.ts
│   │   │   ├── index.ts
│   │   │   ├── item/
│   │   │   │   ├── block.json
│   │   │   │   ├── edit.tsx
│   │   │   │   ├── edit.test.tsx
│   │   │   │   ├── render.php
│   │   │   │   ├── save.tsx
│   │   │   │   └── save.test.tsx
│   │   │   ├── render.php
│   │   │   ├── save.tsx
│   │   │   ├── save.test.tsx
│   │   │   └── style.scss
│   │   ├── process-steps/                      # parent/item pair (mirrors scroll-section/scroll-section-item) — numbered step timeline, editors add/remove steps via sidebar "+ Add Step"/"Remove Last Step" (1 to 5+, no code change); step numbers, connecting line and first-step highlight are pure CSS (counter-increment + :first-child), no per-step attribute; stacks into a vertical timeline under $breakpoint-mobile; parent uses useInnerBlocksProps() (not <InnerBlocks/>) so the editor's 3-column row matches the frontend exactly
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with a placeholder clientId (no attributes prop)
│   │   │   ├── edit.tsx
│   │   │   ├── edit.test.tsx
│   │   │   ├── index.test.ts
│   │   │   ├── index.ts
│   │   │   ├── item/
│   │   │   │   ├── block.json
│   │   │   │   ├── edit.tsx
│   │   │   │   ├── edit.test.tsx
│   │   │   │   ├── render.php
│   │   │   │   ├── save.tsx
│   │   │   │   └── save.test.tsx
│   │   │   ├── render.php
│   │   │   ├── save.tsx
│   │   │   ├── save.test.tsx
│   │   │   └── style.scss
│   │   ├── project-card/                       # dynamic block (render.php, ServerSideRender preview) — cardId attribute only, embeds a kt_project_card post (functions/project-card.php) by ID; card layout/style is edited once in the Site Editor's single-kt_project_card template and propagates to every embed; full color/spacing/border/typography supports (both "border" and legacy "__experimentalBorder" keys) let an individual embed also be restyled per-instance
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default cardId
│   │   │   ├── edit.tsx                        # Inspector card picker (post combobox over kt_project_card) + ServerSideRender preview
│   │   │   ├── index.tsx
│   │   │   ├── panel.tsx                       # PluginDocumentSettingPanel on the kt_project_card edit screen — description (hover overlay text), tags, project URL
│   │   │   └── render.php
│   │   ├── protected-content/                  # RSA-encrypted, bot-obfuscated content (email/phone/address/other); linkLabel + buttonStyle attributes let phone/email reveal a fixed label styled as a site button instead of the raw value — core/button can't be a workaround (no InnerBlocks support, so nothing can nest inside it)
│   │   │   ├── block.json
│   │   │   ├── html-mode-editor.tsx                # HTML Mode textarea and preview
│   │   │   ├── index.stories.tsx                   # Storybook: renders the named Edit export with block.json's default attributes
│   │   │   ├── index.test.tsx
│   │   │   ├── index.tsx
│   │   │   ├── protected-content-types.ts          # attribute types and class-name builder
│   │   │   ├── protection-settings-panel.tsx       # Protection Settings inspector panel
│   │   │   ├── render.php
│   │   │   └── style.scss
│   │   ├── recently-viewed-dynamic/            # dynamic block (render.php, ServerSideRender preview) wrapping kotlinskidev_render_recently_viewed_shell() (functions/search-page-dynamic-blocks.php), placed standalone in templates/page-search.html right after popular-content-dynamic — see blog-topics-grid-dynamic/ above for why this folder-based form replaced a bare PHP-only register_block_type(). The server side only renders a hidden shell (heading + empty .kt-post-card-grid) — src/scripts/recently-viewed.ts populates it client-side from the visitor's own localStorage browsing history, since that data doesn't exist server-side or in the editor; an InspectorControls Notice in index.tsx explains why the editor preview always looks empty. Same "Card Hover Effects" panel (cardHoverBackgroundColor, blurOtherCards/blurAmount) as popular-content-dynamic, writing the same --kt-post-card-grid-card-hover-bg/--kt-blur-amount vars (inherited automatically by the client-built cards too, since they reuse the exact kt-post-card-grid__card classes) plus has-blur-siblings on its own grid
│   │   │   ├── block.json
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── related-articles-dynamic/           # dynamic block (render.php, ServerSideRender preview) wrapping kotlinskidev_render_related_articles_fresh_per_language() (functions/blog-topic-manager.php), placed in templates/article.html — see blog-topics-grid-dynamic/ above for why this folder-based form replaced a bare PHP-only register_block_type(). Cards are the shared kt-post-card-grid (functions/post-card-renderer.php's kotlinskidev_render_post_card()), with the 🎯/📂/🏷️ relation label passed as its badge_label, replacing an old inline-styled one-off card. Same "Card Hover Effects" panel as category-posts-grid-dynamic (functions/card-hover-style-vars.php)
│   │   │   ├── block.json
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── responsive-display/                 # extension: per-breakpoint show/hide
│   │   │   ├── __snapshots__/
│   │   │   ├── device-controls.tsx                 # per-device Display/Flex/Grid/Self selects
│   │   │   ├── display-attribute.ts                # attribute types, class-string builder shared by editor preview and save
│   │   │   ├── display-options.ts                  # select option lists
│   │   │   ├── filter.characterization.test.tsx    # Jest characterization: registration, saved extraProps and editor wrapper snapshots across a block matrix
│   │   │   ├── index.test.tsx
│   │   │   └── index.tsx
│   │   ├── responsive-font-size/               # extension: per-breakpoint font-size override
│   │   │   ├── __snapshots__/
│   │   │   ├── breakpoint-control.tsx              # one breakpoint row: preset select or custom rem slider
│   │   │   ├── filter.characterization.test.tsx    # Jest characterization: registration, saved extraProps and editor wrapper snapshots across a block matrix
│   │   │   ├── font-size-types.ts                  # attribute and option types
│   │   │   ├── index.test.tsx
│   │   │   ├── index.tsx
│   │   │   └── inline-control.tsx                  # collapsible Typography-panel control with the three breakpoint rows
│   │   ├── responsive-grid-columns/            # extension: per-breakpoint Desktop/Tablet/Mobile column-count NumberControls (1-12, each falls back to the next larger breakpoint when left empty) for a core/group with layout.type "grid", writing --kt-grid-columns-{desktop,tablet,mobile} as editor preview wrapperProps.style; the actual frontend output is server-computed by functions/responsive-grid-columns.php instead of relying on the saved static markup, since the attribute only ever renders meaningfully on a grid layout
│   │   │   ├── __snapshots__/
│   │   │   ├── filter.characterization.test.tsx    # Jest characterization: registration, saved extraProps and editor wrapper snapshots across a block matrix
│   │   │   └── index.tsx
│   │   ├── responsive-height/                  # extension: per-breakpoint min-height override (e.g. overrides core Cover block's 430px default on mobile)
│   │   │   ├── __snapshots__/
│   │   │   ├── filter.characterization.test.tsx    # Jest characterization: registration, saved extraProps and editor wrapper snapshots across a block matrix
│   │   │   ├── height-value-control.tsx            # keyword preset + unit control
│   │   │   ├── index.test.tsx
│   │   │   └── index.tsx
│   │   ├── responsive-image/                   # static image block, swaps desktop/mobile image at a breakpoint
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default attributes
│   │   │   ├── edit.tsx
│   │   │   ├── index.ts
│   │   │   ├── save.tsx
│   │   │   └── style.scss
│   │   ├── responsive-order/                   # extension: per-breakpoint flex/grid order
│   │   │   ├── __snapshots__/
│   │   │   ├── filter.characterization.test.tsx    # Jest characterization: registration, saved extraProps and editor wrapper snapshots across a block matrix
│   │   │   ├── index.test.tsx
│   │   │   ├── index.tsx
│   │   │   ├── order-attribute.ts                  # attribute type and order class-string builder
│   │   │   └── order-controls.tsx                  # Desktop/Tablet/Mobile order NumberControls
│   │   ├── responsive-spacing/                 # extension: per-breakpoint padding/margin per side
│   │   │   ├── __snapshots__/
│   │   │   ├── filter.characterization.test.tsx    # Jest characterization: registration, saved extraProps and editor wrapper snapshots across a block matrix
│   │   │   ├── index.test.tsx
│   │   │   ├── index.tsx
│   │   │   ├── spacing-attribute.ts                # types, defaults, preview-style builder
│   │   │   └── spacing-group-control.tsx           # four-side UnitControl grid
│   │   ├── responsive-width/                   # extension: per-breakpoint width/max-width
│   │   │   ├── __snapshots__/
│   │   │   ├── filter.characterization.test.tsx    # Jest characterization: registration, saved extraProps and editor wrapper snapshots across a block matrix
│   │   │   ├── index.test.tsx
│   │   │   ├── index.tsx
│   │   │   └── width-value-control.tsx             # keyword preset + unit control
│   │   ├── scroll-animations/                  # extension: scroll-triggered entrance animation + delay
│   │   │   ├── __snapshots__/
│   │   │   ├── filter.characterization.test.tsx    # Jest characterization: registration, saved extraProps and editor wrapper snapshots across a block matrix
│   │   │   ├── index.test.tsx
│   │   │   ├── index.tsx
│   │   │   ├── scroll-animation-attributes.ts      # attribute definitions and saved class builder
│   │   │   └── scroll-animation-panel.tsx          # Scroll Animations inspector panel
│   │   ├── scroll-section/                     # horizontal-pan-on-vertical-scroll section (GSAP ScrollTrigger) — pins .scroll-section itself with GSAP's own pinSpacing:true (spacer sized once, no per-frame reconciliation). The nearest ancestor with the scroll-section-pin-boundary class (toggled via the scroll-section-pin-boundary extension below) gets pinned instead of the bare section, letting neighboring content peek above/below during the scrub; style.scss strips the kt-full-bleed-breakout mixin's static transform from any .full-width ancestor so GSAP's own pinType auto-detection stays on native, compositor-driven "fixed"
│   │   │   ├── docs/
│   │   │   │   └── SKILL.md
│   │   │   ├── item/
│   │   │   │   ├── block.json
│   │   │   │   ├── edit.tsx
│   │   │   │   ├── render.php
│   │   │   │   └── save.tsx
│   │   │   ├── CLAUDE.md
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default attributes
│   │   │   ├── edit.tsx
│   │   │   ├── index.ts
│   │   │   ├── init.ts
│   │   │   ├── render.php
│   │   │   ├── save.tsx
│   │   │   └── style.scss
│   │   ├── scroll-section-pin-boundary/        # extension: "Scroll Section Pinning (GSAP)" toggle on every block (minus a small dynamic-preview/raw-markup exclusion list) — applies the scroll-section-pin-boundary class scroll-section/init.ts looks for, same blocks.registerBlockType/editor.BlockEdit/blocks.getSaveContent.extraProps pattern as scroll-animations
│   │   │   └── index.tsx
│   │   ├── scroll-to-top/                      # "back to top" — fixed-arrow or full-width-bar variant
│   │   │   ├── block.json
│   │   │   ├── index.stories.tsx               # Storybook: renders the named Edit export with block.json's default attributes
│   │   │   ├── index.tsx
│   │   │   ├── render.php
│   │   │   └── style.scss                      # bar-variant layout only (fixed-arrow styling stays in styles/scroll.scss)
│   │   ├── search-form-dynamic/                # dynamic block (edit.tsx + ServerSideRender preview) wrapping kotlinskidev_render_search_form_fresh_per_language() (functions/search-page-dynamic-blocks.php), placed in templates/search.html and templates/page-search.html — see blog-topics-grid-dynamic/ above for why this folder-based form replaced a bare PHP-only register_block_type(); the only one of the 4 search-page-dynamic blocks with Inspector controls (a "Search Form Colors" panel — wrapperBackgroundColor/inputBorderColor/labelColor, same ColorGradientControl pattern as certificate/'s secondaryTextColor/accentColor) since it's the only one whose colors live in src/styles/search.scss raw-HTML classes rather than resolving from theme.json's global CSS vars already present everywhere; editorStyle loads the compiled build/css/critical-search.css so the form isn't naked-HTML in the Site Editor (that file is otherwise only inlined frontend-side via wp_head, which never fires in the editor)
│   │   ├── search-header-dynamic/              # dynamic block (render.php, ServerSideRender preview, no attributes) wrapping kotlinskidev_render_search_header_fresh_per_language() (functions/search-page-dynamic-blocks.php), placed in templates/search.html and templates/page-search.html — see blog-topics-grid-dynamic/ above for why this folder-based form replaced a bare PHP-only register_block_type()
│   │   ├── search-panel/                       # search trigger button opening a modal/dropdown panel — render.php applies kotlinskidev_nav_reveal_class_and_style() directly onto .kt-search-panel__modal, and kotlinskidev_stagger_reveal_items() onto the search form, the popular-pages title, and each kt-popular-pages__item (markers wp-block-search, kt-popular-pages__title, kt-popular-pages__item) so the whole dropdown's content stagger-fades in as one sequence (functions/nav-reveal-render.php)
│   │   ├── search-results-dynamic/             # dynamic block (render.php, ServerSideRender preview) wrapping kotlinskidev_render_search_results_fresh_per_language() (functions/search-page-dynamic-blocks.php), placed in templates/search.html — see blog-topics-grid-dynamic/ above for why this folder-based form replaced a bare PHP-only register_block_type(). Result cards are a 3-desktop-column kt-search-results-grid (same BEM-card/auto-fit-minmax(21.875rem) pattern as blog-topics-grid-dynamic, replacing the old 1-2-column search-result-grid list), with a "Search Result Card Style" Inspector panel (cardTextColor/cardBorderColor/cardBackgroundColor/buttonBackgroundColor/buttonTextColor/buttonHoverBackgroundColor/buttonHoverTextColor) writing --kt-search-results-grid-* custom properties (kotlinskidev_build_search_results_style_vars()) consumed in src/styles/search-results-grid.scss; the "Read Article"/"View Page" button carries has-background/has-text-color for the same reason documented on blog-topics-grid-dynamic's button. Card images (and the no-featured-image placeholder) are forced to a 16:9 box via object-fit:cover so every card in a grid row is the same height, unlike blog-topics-grid-dynamic's natural-height images — this grid's thumbnails vary too widely in source ratio for natural height to stay even across 3 columns. The meta row no longer shows reading time (kotlinskidev_reading_time() — still used by functions/blog-topic-manager.php's category-posts-grid and related-articles renderers). The type badge/tag pills use dedicated flat kt-search-results-grid__badge/__tag classes rather than the sitewide kt-gradient-pill, which carries a ::before gradient-border ring (same effect already stripped from pagination). Same "Card Hover Effects" panel as blog-topics-grid-dynamic (cardHoverBackgroundColor, blurOtherCards/blurAmount via the shared BlurAmountControl), writing has-blur-siblings onto the inner .kt-search-results-grid div (kotlinskidev_render_search_results_fresh_per_language()'s new $blur_other_cards param) to reuse blur-siblings.scss's generic selector
│   │   │   ├── block.json
│   │   │   ├── index.stories.tsx               # Storybook: renders SearchPanelEdit via buildEditProps() (full BlockEditProps shape)
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── service-location/                   # not a block — build entry only, enqueued via enqueue_block_editor_assets (functions/service-locations.php)
│   │   │   ├── panel.tsx                       # PluginDocumentSettingPanel on the service_location edit screen — sets the "city" post-meta field that every bound heading/paragraph on the page reads; a second "Local Content" panel edits the per-city fields (intro, audience, distance, 2 FAQ pairs, up to 3 featured projects) and shows a Ready / Needs content notice
│   │   │   ├── readiness.ts                    # pure helpers mirroring the PHP readiness rule (isLocalContentReady) plus FAQ pair and featured-project list updaters
│   │   │   └── readiness.test.ts               # jest tests for readiness.ts
│   │   ├── shared/                             # shared editor UI: ColorGradientControl, PanelColorGradientSettings (native Text/Background-style collapsed row+popover), NavIconPicker, BlurAmountControl
│   │   │   ├── blur-amount-control.tsx         # preset/custom blur-intensity SelectControl+TextControl, presets from theme.json's settings.custom.gridHoverBlur; shared by blur-siblings and navigation's blurInactiveLinks
│   │   │   ├── color-attribute-fields.tsx      # list of solid-color attribute controls for the dynamic card blocks and city-grid
│   │   │   ├── color-gradient-control.ts
│   │   │   ├── nav-icon-picker.tsx
│   │   │   ├── solid-color-control.tsx         # one clearable solid-color control writing an attribute string
│   │   │   ├── use-block-items.ts              # add/remove-last inner item hook for scroll-section and process-steps
│   │   │   ├── use-current-post.ts             # current post type and meta hooks for the document setting panels
│   │   │   └── use-post-options.ts             # published post titles as select options
│   │   ├── simple-grid/                        # CSS-grid container, column count derives from Holder children
│   │   │   ├── block.json
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default attributes
│   │   │   ├── edit.tsx
│   │   │   ├── index.ts
│   │   │   ├── render.php
│   │   │   ├── save.tsx
│   │   │   └── style.scss
│   │   ├── slider/                             # wpe/slider — generic Swiper carousel, InnerBlocks (core/cover) slides; centerSlides+peek for a centered-peek layout
│   │   │   ├── assets/
│   │   │   ├── block.json
│   │   │   ├── constants.ts
│   │   │   ├── editor-layout.ts                    # editor slide-width CSS variables, palette normalisation, max-width units
│   │   │   ├── responsive-sections.tsx             # Desktop/Tablet/Mobile inspector section wrappers
│   │   │   ├── settings-autoplay.tsx               # inspector: autoplay, continuous autoplay, progress circle, time, smooth transition
│   │   │   ├── settings-behavior.tsx               # inspector: scrollbar/loop/draggable and mousewheel/keyboard toggles
│   │   │   ├── settings-blur.tsx                   # inspector: blur-other-slides toggle + amount
│   │   │   ├── settings-centered.tsx               # inspector: centered slides, side peek, max slide width
│   │   │   ├── settings-highlight.tsx              # inspector: equal height, active-slide highlight colour/strength
│   │   │   ├── settings-navigation.tsx             # inspector: navigation, pagination, pagination style/placement
│   │   │   ├── settings-panel.tsx                  # composes every settings-*.tsx group into the Settings panel
│   │   │   ├── settings-responsive.tsx             # inspector: slides per view and spacing per breakpoint
│   │   │   ├── slider-attributes.ts                # SliderAttributes + SliderSettingsProps types
│   │   │   ├── slider-canvas.tsx                   # editor canvas: swiper wrapper, arrows, pagination dots, appender
│   │   │   ├── slider-options.ts                   # SliderOptions: the data-swiper JSON the frontend parses
│   │   │   ├── slider-toolbar.tsx                  # block toolbar "Add Slide" button
│   │   │   ├── swiper-autoplay.ts                  # click pause/resume, progress circle, active-index resync on autoplay events
│   │   │   ├── swiper-catch-up.ts                  # continuous autoplay: advance/wrap to nearest snap, catch-up animation to the next boundary
│   │   │   ├── swiper-continuous-autoplay.ts       # continuous autoplay controller: hover/focus/press/modal/touch pause wiring, start-on-visible
│   │   │   ├── swiper-pagination.ts                # pagination element wiring and re-render once the page has fully loaded
│   │   │   ├── swiper-parameters.ts                # pure builder of the Swiper parameter object (breakpoints, spacing, speed, autoplay)
│   │   │   ├── swiper-pause-state.ts               # continuous autoplay pause reasons and freeze/resume decision logic
│   │   │   ├── swiper-stall-watchdog.ts            # restarts a continuous autoplay that stopped moving
│   │   │   ├── swiper-translate.ts                 # reads/freezes the wrapper translate (including WebKit matrix3d)
│   │   │   ├── use-active-slide.ts                 # editor hook: active slide index synced with the block selection
│   │   │   ├── use-slider-inner-blocks-props.ts    # editor hook: InnerBlocks template and options for the slides
│   │   │   ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default attributes
│   │   │   ├── edit.tsx
│   │   │   ├── editor.scss
│   │   │   ├── index.ts
│   │   │   ├── init.ts
│   │   │   ├── render.php
│   │   │   ├── save.tsx
│   │   │   ├── style.scss
│   │   │   └── swiper-init.ts
│   │   ├── slider-modal-trigger/               # extension: adds modalId to core/cover slides inside wpe/slider (className contains swiper-slide)
│   │   │   ├── index.test.tsx
│   │   │   └── index.tsx
│   │   ├── social-section/                     # social-links row, ancestor: core/navigation
│   │   │   ├── item/
│   │   │   │   ├── block.json
│   │   │   │   └── render.php
│   │   │   ├── block.json
│   │   │   ├── index.tsx
│   │   │   ├── render.php
│   │   │   ├── social-item-edit.stories.tsx    # Storybook: renders the named SocialItemEdit export via buildEditProps() (full BlockEditProps shape), using item/block.json's defaults
│   │   │   └── social-section-edit.stories.tsx # Storybook: renders the named SocialSectionEdit export via buildEditProps() (full BlockEditProps shape)
│   │   ├── speed-dial/                         # kotlinskidev/speed-dial + kotlinskidev/speed-dial-item — floating toggle that opens a stack of quick actions (phone, email, accessibility plugin, link, accessibility option, custom blocks); dynamic render.php, shipped in parts/footer.html, see docs/speed-dial-spec.md
│   │   │   ├── item/
│   │   │   │   ├── action-defaults.ts          # per-action default title/label/icon
│   │   │   │   ├── action-fields.tsx           # Inspector fields per action
│   │   │   │   ├── block.json
│   │   │   │   ├── edit.test.tsx
│   │   │   │   ├── edit.tsx
│   │   │   │   ├── render.php
│   │   │   │   └── save.tsx
│   │   │   ├── a11y-bridge.test.ts
│   │   │   ├── a11y-bridge.ts                  # opens/toggles the accessibility plugin panel from an item
│   │   │   ├── block.json
│   │   │   ├── color-settings.tsx
│   │   │   ├── controller.test.ts
│   │   │   ├── controller.ts                   # open/close state, outside-click, focus-out, reduced motion
│   │   │   ├── dom-fixture.ts                  # shared Jest DOM fixture
│   │   │   ├── edit.stories.tsx
│   │   │   ├── edit.test.tsx
│   │   │   ├── edit.tsx
│   │   │   ├── icon-select.tsx
│   │   │   ├── icons.json                      # built-in icon path data, also read by functions/speed-dial.php
│   │   │   ├── index.test.ts
│   │   │   ├── index.ts
│   │   │   ├── init.test.ts
│   │   │   ├── init.ts                         # viewScript entry
│   │   │   ├── keyboard.test.ts
│   │   │   ├── keyboard.ts                     # arrow/Home/End/Escape roving focus
│   │   │   ├── render.php
│   │   │   ├── save.tsx
│   │   │   ├── style.scss
│   │   │   ├── types.ts
│   │   │   ├── validation.test.ts
│   │   │   └── validation.ts
│   │   ├── tag-posts-grid-dynamic/             # dynamic block (render.php, ServerSideRender preview) wrapping kotlinskidev_render_tag_posts_grid_fresh_per_language() (functions/tag-archive-manager.php), placed in templates/tag.html — folder-based form (functions/blocks.php) replacing the old bare register_block_type('kotlinskidev/tag-posts-grid-dynamic', ['render_callback' => ...]) in functions/tag-archive-manager.php, same fix already applied to blog-topics-grid-dynamic and its siblings, needed here specifically to carry its new "Card Hover Effects" panel (cardHoverBackgroundColor, blurOtherCards/blurAmount via functions/card-hover-style-vars.php). Cards are the shared kt-post-card-grid (functions/post-card-renderer.php's kotlinskidev_render_post_card())
│   │   │   ├── block.json
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   ├── text-gradient/                      # extension: "Text" row (dual Color/Gradient tabs, one control covers both) in the native Color panel for any block with color-text support (core/paragraph, core/heading, etc.), rendered via core's own PanelColorGradientSettings — this installed WP core version (7.1) never wires up its own native per-block "Text" swatch into the Styles-tab Color panel at all (confirmed by removing this filter live: the Color section renders completely empty), so this extension is the only way to set a block's text color/gradient from the sidebar; labeled "Text Gradient" until 2026-11-01, renamed to "Text" since it was being mistaken for a gradient-only control — see functions/text-gradient.php for the frontend/render side
│   │   │   ├── index.test.tsx
│   │   │   └── index.tsx
│   │   ├── text-justify-controls/              # extension: toolbar Justify align button for paragraph/heading
│   │   │   └── index.tsx
│   │   ├── text-line-clamp/                    # extension: "Truncate Text" line-clamp + Read more/Read less toggle for core/paragraph
│   │   │   └── index.tsx
│   │   ├── text-shadow-support/                # extension: text-shadow swatch picker for shadow-supporting blocks
│   │   │   ├── TextShadowSwatches.tsx
│   │   │   └── index.tsx
│   │   ├── theme-switcher/                     # dark/light mode toggle button
│   │   │   ├── block.json
│   │   │   ├── index.stories.tsx               # Storybook: renders the named Edit export (no attributes — ServerSideRender-only)
│   │   │   ├── index.tsx
│   │   │   └── render.php
│   │   └── translated-text/                    # heading/paragraph translated via Polylang strings (pll__()), so one template markup is shared across all languages instead of a per-language duplicate template — see functions/translated-text.php for the admin-side string registration. When tagName is "a", render.php/edit.tsx both add wp-block-button__link + wp-element-button base classes automatically (every published instance already carried these by hand) so it gets core's button chrome for free, and the block is registered for the same 21 button Style variants as core/button/content-tabs-nav-link (functions/button-style-variants.php) — picking one only visually does anything on the "a" tag, since src/styles/translated-text-button-variants.scss scopes every rule to `a.wp-block-kotlinskidev-translated-text.is-style-*`. edit.tsx also keeps the Styles-panel grid itself tagName-gated: on each selection it register/unregisters those 21 variants from the `core/blocks` registry (`select('core/blocks').getBlockStyles()`, not `getBlockType().styles` — that one only reflects block.json's own static `styles` key, which is empty here, and stays stale/desynced from the PHP-registered ones) so the picker only ever appears for "a" instances, not headings/paragraphs. block.json's color support sets `__experimentalDefaultControls.background: true` so the Background row is visible immediately instead of needing the "..." menu, matching the fontSize/padding/margin defaults already set here. The "a" tag's Link control is `__experimentalLinkControl` (same as kotlinskidev/button), writing either a plain `href` string (translated the old way, via functions/translated-text.php's `{stringName}-href` Polylang string) or, when a real Page/CPT entry is picked from search, a `linkedPostId` attribute that render.php resolves per-visitor via `get_permalink( kotlinskidev_resolve_translatable_post_id( $linkedPostId ) )` — automatic cross-language resolution, no string translation needed
│   │       ├── block.json
│   │       ├── edit.stories.tsx                # Storybook: renders Edit with block.json's default attributes
│   │       ├── edit.tsx
│   │       ├── index.ts
│   │       └── render.php
│   ├── formats/                                # custom RichText format types
│   │   ├── glow-text/
│   │   │   └── index.tsx                       # registers the kotlinskidev/glow-text RichText format — wraps the selection in <span class="has-enhanced-hover-glow" style="--hover-text-spotlight-color:...">, reusing hover-glow.scss/hover-glow.ts entirely as-is (same class the block-level Hover Effects panel's toggle uses, so no new CSS/JS needed); popover UI mirrors gradient-highlight's (solid color only, no gradient — matches the block-level glow's own gradient-text exclusion)
│   │   ├── gradient-highlight/
│   │   │   ├── editor.scss                     # editor-only styling for the format's popover UI
│   │   │   ├── index.tsx                       # registers the gradient-highlight RichText format
│   │   │   └── style.scss                      # frontend + editor shared styling for the rendered span
│   │   └── offer-value/
│   │       ├── editor.scss                     # editor-only styling for the Offer value span and popover
│   │       ├── index.test.tsx
│   │       └── index.tsx                       # registers the kotlinskidev/offer-value RichText format — wraps the selection in a span carrying offer key/variant/field, resolved server-side by functions/offers.php
│   ├── offers/                                 # kt_offer post-editor settings panel
│   │   ├── panel.stories.tsx
│   │   ├── panel.test.tsx
│   │   └── panel.tsx                           # PluginDocumentSettingPanel on the kt_offer edit screen — key, currency, placeholder flag and variants editor
│   ├── scripts/                                # frontend TS modules, bundled via src/index.ts / src/critical.ts
│   │   ├── accessibility.ts                    # DOM/motion/video a11y helpers, reduced-motion checks
│   │   ├── accessibility/                            # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── accessibility-utils.ts                # accessibility utils module
│   │   │   ├── motion-preference.ts                  # motion preference module
│   │   │   ├── reduced-motion-query.ts               # reduced motion query module
│   │   │   ├── reduced-motion-video-controller.ts    # reduced motion video controller module
│   │   │   ├── submenu-toggles.ts                    # submenu toggles module
│   │   │   ├── video-indicator.ts                    # video indicator module
│   │   │   └── video-operations.ts                   # video operations module
│   │   ├── active-link-state.ts                 # single-pass DOM scan on load: marks <a href> pointing at location.pathname with kt-link-current/aria-current and blocks its click (unless a data-link-navigates ancestor + aria-haspopup panel trigger); reads window.kotlinskidevActiveLinkState (enabled/blockClicks) localized by functions/active-link-state.php — replaced a render_block PHP filter that cost ~104ms/page (redundant per-anchor URL parsing + ancestor re-scanning of already-processed block content)
│   │   ├── analytics-providers/                # multi-vendor analytics dispatch — add a new tracking system here, call sites (track-event.ts's trackEvent()) never change
│   │   │   ├── types.ts                        # AnalyticsProvider interface ({ id, isReady(), send() }) + shared AnalyticsEventParams type
│   │   │   ├── gtag-provider.ts                 # sends event name/params through to window.gtag('event', ...) verbatim
│   │   │   ├── gtag-provider.test.ts
│   │   │   ├── meta-pixel-provider.ts           # maps our event names to Meta's own standard events where one exists (generate_lead → Lead, etc. via STANDARD_EVENT_NAMES) and falls back to fbq('trackCustom', ...) otherwise
│   │   │   ├── meta-pixel-provider.test.ts
│   │   │   ├── routing.ts                       # EVENT_PROVIDER_IDS: which provider(s) each event name reaches, defaulting to gtag-only — the one place to add a provider to (or remove one from) a specific event
│   │   │   └── routing.test.ts
│   │   ├── analytics.ts                        # sitewide side effects — via main.js only (never import into a per-block bundle, duplicates the listener): delegated document click listener firing cta_click/select_content(content_type:"project")/language_switch from existing markup conventions (.wp-block-button__link/.kt-button__link, .kt-project-card, .kt-lang-panel__list a[hreflang]) or an explicit data-ga-event/data-ga-* attribute, plus cookie_consent_click/accessibility_toggle_click for two third-party plugin trigger buttons we don't render ourselves (Complianz's .cmplz-btn.cmplz-manage-consent, the Kotlinskidev Accessibility plugin's #ka11y-root launcher host — delegation here instead of editing plugin files, brittle if either plugin renames its class); page_not_found fires once on load via the error404 body class; exposes window.kotlinskiAnalytics.trackEvent for PHP-rendered inline scripts (e.g. contact-form/render.php); re-exports track-event.ts's trackEvent
│   │   ├── animated-counter.ts                 # counts up numeric values on scroll into view
│   │   ├── canvas-background/                  # DB-managed, zero-deploy canvas background engine (functions/canvas/scene.php resolves the recipe server-side, this just consumes it)
│   │   │   ├── init.ts                          # eager glue (own webpack entry, manually declared in webpack.config.js — not auto-scanned like src/blocks/ — and also imported directly by src/editor.ts for the block-editor bundle): watches both the top-level document and Gutenberg's iframe[name="editor-canvas"] document (each with its own IntersectionObserver/MutationObserver pair, built from that document's own defaultView to stay realm-correct across the iframe boundary), since WP's block editor renders all block content inside that iframe's separate Document — a persistent MutationObserver picks up .kt-canvas-bg[data-canvas-recipe] hosts as ServerSideRender injects/replaces them, rather than one-shot-scanning at DOMContentLoaded (which always finds zero in the editor). The editor-canvas iframe's real content loads via a `blob:` URL navigation after an initial placeholder document already exists with a body, so watchEditorIframes() always attaches a `load` listener (never conditionally, based on whether the iframe "looks ready") and re-runs watchDocument() on every fire — watchDocument() itself dedupes per actual Document object, so re-attaching to the same real document is a safe no-op. dynamic import()s ./runtime only once a host nears the viewport
│   │   │   ├── runtime.ts                       # heavy chunk (canvas-background-runtime): one shared module-level requestAnimationFrame loop drives every mounted instance and fully stops once none are active; mount()/setActive() exports; resolves var(--wp--preset--color--*) params to concrete colors via a fresh per-call probe element (cached per instance, invalidated on html[class] change so light/dark toggling updates live); DPR-aware ResizeObserver sizing; a shared MutationObserver sweeps instances whose host left the DOM (checked via host.isConnected, not document.contains(host), so it's correct for a host in any document). mount() reads its ResizeObserver/createElement/devicePixelRatio/getComputedStyle all from host.ownerDocument.defaultView rather than the bare global — this module executes in the top window's realm (dynamically imported from there), and a cross-realm ResizeObserver doesn't reliably fire when a host inside Gutenberg's editor-canvas iframe resizes because the iframe itself was resized from outside (confirmed live: canvas silently stuck at its mount-time size after toggling the editor sidebar, until this fix)
│   │   │   ├── registry.ts                      # fixed layerType → draw-function map — the only place a layer recipe's JSON is ever consumed, never eval()/Function()
│   │   │   ├── types.ts                         # CanvasRecipe/CanvasLayer/CanvasDrawContext shared types
│   │   │   ├── color.ts                         # parseColorToRgb01(): one shared 1x1-canvas getImageData color→RGB-float parser, memoized by resolved CSS color string, used by every WebGL layer instead of each defining its own — a per-frame, per-layer getImageData readback (a GPU→CPU sync) was the entire cause of a 980ms Lighthouse Total Blocking Time on a page stacking several WebGL layers, confirmed via Chrome's own "Multiple readback operations" console warning before the fix
│   │   │   ├── engine.test.ts                   # mount/pause-resume/reduced-motion/shared-loop-stop coverage against runtime.ts, mocking rAF/ResizeObserver/canvas 2D context
│   │   │   └── layers/                          # one draw(ctx, drawContext) function per src/blocks/canvas-background/layer-* block type (gradient, noise, grid-lines, blob, sweep — pure Canvas2D; light-rays, curved-rays, star-field, warp-field, nebula, aurora, neon-waves, hex-tiles, deep-field, floating-panels, pleiades — own offscreen WebGL canvas+shader each, single-pass, cached per-instance via the shared cache object, color resolved via color.ts, all with webglcontextlost/restored recovery; orbit-trails — same WebGL+context-loss pattern but two-pass, ping-ponging a pair of offscreen framebuffers each frame to accumulate a fading feedback trail)
│   │   │   ├── dom.ts                                # dom module
│   │   │   ├── environment.ts                        # environment module
│   │   │   ├── event-emitter.ts                      # event emitter module
│   │   │   ├── timing.ts                             # timing module
│   │   │   ├── translations.ts                       # translations module
│   │   │   └── types.ts                              # types module
│   │   ├── cookie-consent.ts                   # replaces Complianz consent button with custom cookie icon
│   │   ├── editor-theme-toggle.ts              # dark/light toggle button inside the block editor canvas
│   │   ├── faq-accordion.ts                    # WAAPI height-animated open/close for FAQ details accordion; fires faq_expand (GA4) via track-event.ts on open only, not close
│   │   ├── faq-accordion/                            # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── animate-details.ts                    # animate details module
│   │   │   └── independent-columns.ts                # independent columns module
│   │   ├── group-link.ts                       # click/keyboard delegation for .kt-group-link, skips nested interactive elements
│   │   ├── cover-video-controls.ts             # shows the first frame when autoplay is off and pauses/resumes cover videos with the viewport and reveals reveal-after-end cover content when the video ends
│   │   ├── responsive-media.ts                 # auto-binds cover and core/video elements to the shared @utils/responsive-media picker
│   │   ├── hamburger.ts                        # mobile nav overlay open/close, submenu collapse, scroll-lock
│   │   ├── hamburger/                                # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── close-hamburger.ts                    # close hamburger module
│   │   │   ├── hamburger-selectors.ts                # hamburger selectors module
│   │   │   ├── open-button.ts                        # open button module
│   │   │   ├── panel-open-state.ts                   # panel open state module
│   │   │   ├── submenu-tabindex.ts                   # submenu tabindex module
│   │   │   └── submenu-toggle-click.ts               # submenu toggle click module
│   │   ├── hide-nav-on-scroll.ts               # hides/shows nav bar based on scroll direction
│   │   ├── hide-nav-on-scroll/                       # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── nav-visibility.ts                     # nav visibility module
│   │   │   ├── scroll-direction-handler.ts           # scroll direction handler module
│   │   │   └── scroll-listening.ts                   # scroll listening module
│   │   ├── hover-glow.ts                       # cursor-following glow for any block with "Enhanced Glow" enabled in the Hover Effects panel — not button-only: kotlinskidev/button, core/button, and any other block (paragraph, heading, group, etc.) — rAF-throttled pointermove sets --kt-glow-x/y relative to the painted text element itself (.kt-button__label, .wp-block-button__link, or the element itself for the generic case), gated behind (hover: hover) and (pointer: fine) and skipped under prefers-reduced-motion. findFragmentRect() computes the offset relative to whichever getClientRects() line fragment the pointer is actually over (not the element's overall multi-line bounding box) — needed because box-decoration-break:clone repaints the background independently per wrapped line, so a position computed against the union box falls outside a given line's own (shorter) box and the glow goes dark exactly when the cursor crosses into a wrapped second/third line. closestNonInlineAncestor() makes the generic (non-button) case listen on the nearest block ancestor rather than the fragmented span itself, so pointermove — and the paired :has()-driven CSS trigger in hover-glow.scss — stays continuous through the small gap between two wrapped line boxes, which the span's own :hover never covers
│   │   ├── hover-glow/                               # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── glow-target.ts                        # glow target module
│   │   │   └── pointer-tracking.ts                   # pointer tracking module
│   │   ├── hover-glow.test.ts
│   │   ├── in-view-hover.ts                    # on (hover: none) a shared centre-band IntersectionObserver toggles is-in-view-hover on the single centre-most hover-capable element (IN_VIEW_HOVER_SELECTOR), only outermost candidates compete and mirror is-in-view-hover onto nested ones, skipping .kt-in-view-hover-off, setting --kt-glow-x/y to the element centre for glow elements, with a debounced rescan for load-more content
│   │   ├── in-view-hover/                            # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── active-state.ts                       # active state module
│   │   │   ├── candidates.ts                         # candidates module
│   │   │   ├── eligibility.ts                        # eligibility module (skips copies inside .wp-lightbox-overlay)
│   │   │   ├── eligibility.test.ts                   # lightbox overlay exclusion
│   │   │   ├── relevant-mutations.ts                 # relevant mutations module
│   │   │   └── rescan-scheduler.ts                   # rescan scheduler module
│   │   ├── in-view-hover-selector.ts           # IN_VIEW_HOVER_SELECTOR and isLinkLike() (link/button/nav detection, cards exempt), kept in its own module so index.ts can gate the lazy import without pulling the script into main.js
│   │   ├── in-view-hover.test.ts
│   │   ├── image-lightbox.ts                   # lightbox open/close/context capture for gallery images; fires lightbox_open (GA4) via track-event.ts on activation
│   │   ├── image-lightbox/                           # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── overlay-lifecycle.ts                  # overlay lifecycle module
│   │   │   ├── source-context.ts                     # source context module
│   │   │   └── trigger-labels.ts                     # trigger labels module
│   │   ├── language-panel.ts                   # wraps initDropdownPanels for .kt-lang-panel
│   │   ├── language.ts                         # small language-related DOM script
│   │   ├── line-clamp.ts                       # ResizeObserver-driven overflow check + click toggle for .kt-line-clamp-toggle (Read more/Read less); fires read_more_click (GA4) via track-event.ts on every toggle, action param distinguishes expand/collapse
│   │   ├── load-more.ts                        # scans [data-kt-load-more-initial], hides children past the limit, wraps a reveal-on-click button in a .kt-load-more__wrapper (alignment), applies its style data attributes as inline styles, and swaps to hover-color overrides on mouseenter/focus (reverting on mouseleave/blur) — reusable across any core/group flagged by functions/load-more.php; fires load_more_click (GA4) via track-event.ts on reveal, with an items_revealed count
│   │   ├── mega-menu.ts                        # desktop mega-menu open/close/backdrop + delay timers
│   │   ├── mega-menu/                                # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── item-bindings.ts                      # item bindings module
│   │   │   ├── mega-menu-constants.ts                # mega menu constants module
│   │   │   ├── mega-menu-controller.ts               # mega menu controller module
│   │   │   ├── nav-bindings.ts                       # nav bindings module
│   │   │   └── panel-bindings.ts                     # panel bindings module
│   │   ├── parallax-deferred-bg.ts             # one IntersectionObserver (400px margin) that sets the background-image of below-the-fold parallax covers from data-kt-parallax-bg, so their full image is not fetched at load
│   │   ├── viewport-deferred-images.ts         # IntersectionObserver (200px margin) that restores data-src/data-srcset/data-sizes on deferred content-tabs images via @utils/load-deferred-images
│   │   ├── button-style-variants.ts            # BUTTON_STYLE_OPTIONS/resolveButtonStyle: editor "Button style" list for google-maps and contact-form, kept in sync with theme.json core/button variations by button-style-variants.test.ts (PHP side: kotlinskidev_resolve_button_style())
│   │   ├── button-style-variants.test.ts
│   │   ├── is-webkit-browser.ts                # isWebKitBrowser(): true for iOS (all browsers), iPadOS desktop-class UA and desktop Safari — hero-carousel uses it to pick the HEVC-with-alpha data-src-alpha source; isIosWebKit(): iOS/iPadOS only (hero-carousel draws the alpha video through a canvas there)
│   │   ├── nav-reveal.ts                   # listens for kt:nav-panel-open/-close (dispatched by hamburger.ts/mega-menu.ts/dropdown-panel.ts), toggles .visible on *-on-reveal elements — both descendants of the dispatched container AND the container itself, since search/language-panel put the class directly on the dispatched modal — so content stagger/fades in via --reveal-delay instead of on scroll
│   │   ├── modal-manager.ts                    # delegated click handler for [data-kt-modal-target]/a[href^="#kt-modal-"], focus trap + inert background, reuses scroll-lock + panel-coordinator; initModalManager() now exported with an immediate-run fallback (matching gallery-lightbox/init.ts) so Storybook (page already loaded) can call it directly instead of waiting on a DOMContentLoaded that already fired; fires modal_open (GA4) via track-event.ts on every open, with the opened modal's id — separate from gallery-lightbox's own lightbox_open
│   │   ├── modal-manager/                            # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── background-inert.ts                   # background inert module
│   │   │   ├── focus-trap.ts                         # focus trap module
│   │   │   └── scroll-guard.ts                       # scroll guard module
│   │   ├── page-views.ts                       # sends a nonce-free page-view beacon after consent and engagement (scroll, dwell time or 10 s)
│   │   ├── recently-viewed.ts                  # loaded on idle by index.ts; records singular post/page views (title/URL/og:image/og:description/article:published_time + single-post-vs-page type) to localStorage kt_recently_viewed, capped at 6, excludes search/404; renders into #kt-recently-viewed as real kt-post-card-grid__card DOM nodes (same markup as functions/post-card-renderer.php's kotlinskidev_render_post_card(), built client-side since this data only exists in localStorage) so Recently Viewed matches Popular Content's card styling exactly, into the .kt-post-card-grid populated by functions/search-page-dynamic-blocks.php's Popular Content section
│   │   ├── recently-viewed/                          # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── card.ts                               # card module
│   │   │   ├── entry-storage.ts                      # entry storage module
│   │   │   ├── entry-types.ts                        # entry types module
│   │   │   ├── page-info.ts                          # page info module
│   │   │   ├── record-view.ts                        # record view module
│   │   │   └── render.ts                             # render module
│   │   ├── console-banner.ts                   # logConsoleBanner(): the developer-guide console messages and load time, loaded from index.ts on idle instead of inside main.js
│   │   ├── console-banner/                           # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── banner-sections.ts                    # banner sections module
│   │   │   ├── banner-styles.ts                      # banner styles module
│   │   │   ├── load-time.ts                          # load time module
│   │   │   └── styled-log.ts                         # styled log module
│   │   ├── protected-content.ts                # frontend reveal/decrypt handler for protected-content block, lazy-loaded by index.ts only when a [data-protected], [data-protection-type] or .kt-copy-btn element exists; fires protected_content_reveal (GA4) via track-event.ts on a successful reveal only, not on a failed decrypt
│   │   ├── restoration.ts                      # stores scrollY per URL on pagehide (sessionStorage key kt-scroll:<path><query>), restores it only on back_forward/reload of that URL and never when the page comes from bfcache for back_forward and reload navigations only (not a plain navigate) — pageshow fires after window's load event, so the restore always happens after marquee/ScrollTrigger have already settled, pairing with functions/scroll-restoration.php's history.scrollRestoration = 'manual' to stop the browser's own earlier, unsynced auto-restore. Restoring retries scrollTo() every animation frame (bounded by a stable-frame count + hard frame cap) rather than a single call, since a pinSpacing:false scroll-section only grows the document's real scrollHeight in response to scroll events — a one-shot scrollTo() gets silently clamped to the still-small, ungrown height and never catches up
│   │   ├── restoration/                              # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── navigation-type.ts                    # navigation type module
│   │   │   ├── restore-scroll.ts                     # restore scroll module
│   │   │   └── stored-position.ts                    # stored position module
│   │   ├── view-transition-reveal.ts           # on a view-transition pagereveal, adds .visible to above-the-fold scroll-animated elements before first paint (style-flush with transition:none so they do not fade from 0)
│   │   ├── visual-viewport-offset.ts                 # keeps the bottom offset in sync with the visual viewport (mobile keyboard and toolbar) for fixed elements
│   │   ├── visual-viewport-offset/                   # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── bottom-offset.ts                      # bottom offset module
│   │   │   ├── offset-updater.ts                     # offset updater module
│   │   │   └── viewport-listeners.ts                 # viewport listeners module
│   │   ├── blocking-stylesheets.ts             # same-origin referrer only: promotes deferred media="print" onload stylesheets to media="all" as they are inserted, so internal navigations wait for cached CSS instead of painting unstyled
│   │   ├── nav-solid-transition.ts             # html.kt-nav-solid from page start/pageswap until load or the view transition finishes: the mobile footer nav uses a solid background (theme.json settings.custom.mobileNav.solidBackground) instead of the translucent glass
│   │   ├── scroll-animations.ts                # IntersectionObserver entrance-animation trigger (skips reveal-after-end covers)
│   │   ├── scroll-animation-selectors.ts       # shared scroll-animation selector list, reveal-after-end selector and will-change cleanup
│   │   ├── scroll-to-top.ts                    # fixed-arrow visibility/progress ring + bar-variant click wiring; fires scroll_to_top_click (GA4) via track-event.ts with a fixed/bar variant param, from the one shared handler both variants (and keyboard activation) call
│   │   ├── search-panel.ts                     # wraps initDropdownPanels for .kt-search-panel, autofocuses input; fires search_panel_open (GA4) via track-event.ts on open
│   │   ├── smooth-scroll-offset.ts             # smooth-scrolls anchor links with header-height offset
│   │   ├── smooth-scroll-offset/                     # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── anchor-links.ts                       # anchor links module
│   │   │   ├── initial-hash.ts                       # initial hash module
│   │   │   └── scroll-to-element.ts                  # scroll to element module
│   │   ├── track-event.ts                      # trackEvent(name, params) — first checks window.kotlinskiAnalyticsConfig.disabledEvents (localized by functions/analytics-events.php from the wp-admin Tracking settings, no-ops for every provider if listed), then looks up analytics-providers/routing.ts for which provider(s) this event reaches and calls send() on each that's isReady(); stateless dispatcher, no direct vendor calls of its own, safe to import into any per-block bundle without duplicating anything — analytics.ts re-exports it and adds the sitewide side-effecting delegation on top
│   │   ├── sticky-header.ts                    # enables/disables sticky header based on scroll threshold
│   │   ├── theme-switcher.ts                   # dark/light theme apply + OS prefers-color-scheme listener; fires theme_mode_toggle (GA4) via track-event.ts only on a real user toggle, not the initial stored/OS-default apply
│   │   ├── theme-switcher/                           # modules split out of the entry file by the clean-code pass (Phase 3)
│   │   │   ├── initial-theme.ts                      # initial theme module
│   │   │   ├── theme-applier.ts                      # theme applier module
│   │   │   ├── theme-switcher-bindings.ts            # theme switcher bindings module
│   │   │   ├── theme-switcher-config.ts              # theme switcher config module
│   │   │   └── theme-switcher-translations.ts        # theme switcher translations module
│   │   ├── app-shell.ts                        # tracks the last scrollTop and, when the app-shell media query flips, re-applies it on the new scroller and dispatches kt:scroll-container-change
│   │   └── utils.ts                            # shared debounce/getBreakpoints/isMobile helpers and the app-shell scroll abstraction (getScrollContainer/getScrollTop/scrollTo/onScroll/getElementScrollTop/getMaxScrollTop/onAppShellChange)
│   ├── styles/                                 # SCSS source partials
│   │   ├── above-the-fold.scss                 # critical layout-shift prevention rules
│   │   ├── accessibility.scss                  # skip-link, prefers-reduced-motion handling
│   │   ├── admin-bar.scss                      # admin-bar-specific overrides (editor-only bundle)
│   │   ├── ai-disclosure.scss                  # .kt-ai-disclosure-badge — absolutely-positioned bottom-left corner label, opaque background so it reads on any image
│   │   ├── animations.scss                     # hover animation class definitions; transform effects (jump/scale/rotate/bounce) compose via --kt-hover-fx-* custom properties so multiple can combine on one element
│   │   ├── article-card.scss                   # .kt-article-card outer card shell (shadow, top corner radius); most per-part styling now lives as block-supports attributes on templates/single-kt_article_card.html instead
│   │   ├── background-effects.scss             # curated animated CSS background/border/text effect classes (kt-bg-fx-*), paired with background-effects-controls
│   │   ├── blog-topics-grid.scss               # .kt-blog-topics-grid card/title/description/meta/button BEM classes, color/background custom properties driven by src/blocks/blog-topics-grid-dynamic's block attributes, including a button :hover state with its own --kt-blog-topics-grid-button-hover-{bg,text-color} vars (falling back to the normal-state vars when unset); replaces the block's former fully-inline styles, also fixing a border with no border-style (never rendered) and a hover:transform declaration inside an inline style attribute (pseudo-classes don't work there). .kt-blog-topics-grid__card uses the shared hover.compose mixin (@use "hover-transitions") for its transform+background-color hover transition, so it composes cleanly with blur-siblings.scss's own hover.compose call on the same element instead of two rules fighting over the transition shorthand
│   │   ├── blog.scss                           # breadcrumbs + taxonomy/tag styling
│   │   ├── blur-siblings.scss                  # .has-blur-siblings — blurs/dims a block's other direct children on hover/focus-within, paired with the blur-siblings extension (core/group and core/columns). .has-blur-siblings-nested extends this to every nested Columns block's leaf .wp-block-column, core/columns only
│   │   ├── border-gradient.scss                # .kt-has-gradient-border utility class (universal border-gradient extension)
│   │   ├── button.scss                         # .kt-button component styles
│   │   ├── button-style-variants.scss          # default ::before border gradient for the 4 core/button .is-style-gradient-outline-{light,dark,adaptive,adaptive-contrast} variants registered in functions/button-style-variants.php; builds on nav.scss's generalized [class*="is-style-gradient-outline"] block (background/mask/hover already handled there) — the fill-*/outline-* variants need no SCSS at all, their color/border comes straight from theme.json's styles.blocks.core/button.variations
│   │   ├── button-variant-map.scss             # $kt-translated-text-variants: the 16 fill/primary/outline colour+border pairs, no CSS output; imported by translated-text-button-variants.scss and by mixins.scss (kt-button-variant-classes, used by the google-maps and contact-form buttons)
│   │   ├── translated-text-button-variants.scss # full self-contained duplicate of all 21 button Style variants (fill-*/primary-*/outline-*/outline-primary-* color+border maps, plus the 4 gradient-outline-* mask-border rules), scoped to `a.wp-block-kotlinskidev-translated-text.is-style-*` instead of core/button's own selector — same reason and pattern as content-tabs/style.scss's $kt-content-tabs-nav-link-variants, since theme.json's core/button variations never apply outside that one block. Imported in critical.scss (not index.scss) alongside button-style-variants.scss, since translated-text "a" instances are used as above-the-fold hero CTAs
│   │   ├── canvas-background.scss              # .kt-canvas-bg positioning (absolute inset:0, pointer-events:none, border-radius:inherit) + a static CSS gradient fallback shown until src/scripts/canvas-background/init.ts mounts a <canvas> (or permanently, with JS disabled) — safe to ship sitewide, unlike the JS engine which is conditionally enqueued. Also .kt-canvas-scrim — same absolute/inset:0 positioning, painted via DOM order above .kt-canvas-bg (both sit at z-index:-1, so later-in-markup wins) and below the host's normal-flow content; its actual color/opacity come from an inline style PHP writes per-block-instance, not from this stylesheet
│   │   ├── certificate.scss                    # .kt-certificate-{badge-card,feature-card,compact-pill} — default visual styling (border/background/padding/layout) for the kotlinskidev/certificate block's 3 layouts, overridden in the cascade by get_block_wrapper_attributes()'s own inline style/classes whenever an editor sets a color/spacing/border/typography value in the Styles panel; .kt-certificate__verify-link — sliding-underline-hover mixin (gradient underline on hover/focus) for the Verify/View-credential links in functions/certificate.php's badge-card and feature-card renderers
│   │   ├── city-grid.scss                      # .kt-city-grid responsive column-count + gap custom properties, plus .kt-city-grid__link card background/border-width/border-radius/padding and .kt-city-grid__link-label text color custom properties, all driven by src/blocks/city-grid's block attributes
│   │   ├── city-map.scss                       # .kt-city-map embed wrapper + expand button, and the .kt-city-map-lightbox fullsize overlay (paired with src/scripts/city-map-lightbox.ts), for the kotlinskidev/city-map dynamic block
│   │   ├── clip-to-radius.scss                 # .has-clipped-corners { overflow: hidden } — paired with the clip-to-radius extension
│   │   ├── collab-split.scss                   # mobile text-align override for .kotlinskidev-collab-split-heading/-copy, paired with patterns/collaborations-split.php
│   │   ├── complianz.scss                      # (critical bundle) Complianz cookie-consent plugin dark/light overrides, adaptive banner logo colours and primary/contrast banner buttons
│   │   ├── complianz-preshow.scss              # critical-bundle consent banner pre-show: html.kt-cmplz-pending backdrop (html::after), banner forced visible once kt-cmplz-parsed, mobile footer-nav offset and button/link sizing duplicated from complianz.scss so the banner never shifts
│   │   ├── components.scss                     # editor placeholder components
│   │   ├── contact-card.scss                   # .kt-contact-card two-column address/hours/phone/email grid for the kotlinskidev/contact-card dynamic block
│   │   ├── contact-detail.scss                 # .kt-contact-detail__label — optional field-name prefix for the kotlinskidev/contact-detail dynamic block
│   │   ├── device-frame.scss                   # .kt-device-frame{,--desktop,--tablet,--phone} bezel chrome (gradient/shadow via the frame-shadow mixin, phone notch) + position modifiers --angled/--overlap/--faded/--peek-top consumed by the project-showcase-*.php patterns, paired with the kotlinskidev/device-frame block. --angled and --faded both mask-fade their own .kt-device-frame__bezel to transparent at the bottom (same linear-gradient stops) so the crop blends into whatever's actually behind it instead of a hardcoded overlay color. .kt-device-frame__lightbox-trigger is the invisible full-cover button for the "Expand on click" toggle (a hover/focus-revealed magnifier badge, its href-less click target picked up by modal-manager.ts via data-kt-modal-target); .kt-device-frame-lightbox__media (inside the footer-printed .kt-modal shell, see functions/device-frame-lightbox.php) is object-fit:contain so the expanded view never crops, unlike the frame's own always-cover __image
│   │   ├── editor-overrides.scss               # block-editor canvas style overrides (editor-only bundle), incl. forcing .wp-block-buttons > .wp-block-button.wp-block-group (a core/group styled as a button, not a real core/button) back to auto-width — core/group's "flow" layout support stretches it full-width in the editor only
│   │   ├── equal-height-columns.scss           # .kt-equal-height-columns: flex-column columns + flex:1 direct children for core/columns, and height:100% grid items for a core/group grid, paired with the equal-height-columns extension
│   │   ├── faq-accordion.scss                  # FAQ details 2-col grid, +/− icon, animating-state overflow
│   │   ├── filter-color.scss                   # .has-filter-color reads --kt-filter-color-light/-dark (set per-instance from theme.json's settings.custom.imageFilterColors); .has-reveal-color-on-hover only centers the img within the figure (flex + align/justify-center), deliberately NOT forcing figure width/height:100% — that would override core/image's own native Layout (Fit/Fill/Fixed) flex-child sizing, so the hover/filter hit-area is whatever size the editor's native Layout panel gives the figure — paired with the image-filter-color extension
│   │   ├── font-fallback.scss                  # critical: "Sora Fallback" @font-face (local Arial with size-adjust and ascent/descent overrides) so the Sora swap causes no layout shift
│   │   ├── form-controls.scss                  # critical: zero-specificity :where() floor so text inputs, textareas and selects are at least 16px on touch / phone width (stops iOS focus zoom)
│   │   ├── footer.scss                         # footer layout (top/brand/nav sections)
│   │   ├── global.scss                         # broad utility classes, social-link overrides
│   │   ├── gradients.scss                      # gradient background utility class
│   │   ├── group-divider.scss                  # .has-divider-between-y/-x — border-top/-left-{width,color} via `inherit` (reads the group's own Border panel values), border-style hardcoded solid; paired with the group-divider extension
│   │   ├── soft-card.scss                      # .kt-soft-card — delicate divider border at rest, primary border + glow on hover/focus/.kt-active (the carousel active slide)
│   │   ├── group-link.scss                     # cursor + focus-visible styling for .kt-group-link, paired with the group-link extension
│   │   ├── overlay-link.scss                   # .kt-overlay-link stretches a link over its host (Cover or .kt-overlay-link-host); .kt-overlay-link--label-hidden hides its text visually
│   │   ├── responsive-media.scss               # keeps the responsive-media <picture> wrapper from affecting cover layout
│   │   ├── responsive-display.scss             # every per-breakpoint display utility the responsive-display panel can emit; loaded on demand via the src/block-styles.json registry (attrs: responsiveDisplay)
│   │   ├── cover-fit-video.scss                # .kt-cover-fit-video sizes the cover with aspect-ratio from --kt-vr-desktop/tablet/mobile per breakpoint, beating core min-height and .above-fold
│   │   ├── hover-glow.scss                      # .has-enhanced-hover-glow cursor glow as a text-clipped radial-gradient background-image (background-clip: text) on the hover color — kotlinskidev/button's .kt-button__label, core/button's .wp-block-button__link directly, and (new) any other block directly, same fixed 5rem radius everywhere (root-relative, deliberately not scaled to the element's own font-size — an em-based radius looked oversized/washed-out on large headings in practice); can't bleed onto a background since it's clipped to text glyphs, not blended; scoped to (hover: hover)/(pointer: fine), disabled under prefers-reduced-motion; spotlight-gradient/text-clip/reduced-motion-reset boilerplate shared via mixins.scss's kt-glow-* mixins. Generic (non-button) case's trigger is `*:has(.has-enhanced-hover-glow...):hover <descendant>` rather than the span's own :hover/:focus-visible — paired with hover-glow.ts's closestNonInlineAncestor(), so a multi-line heading/paragraph keeps glowing through the small gap between two wrapped lines, which the span's own fragmented hit-boxes don't cover
│   │   ├── image-grow-fill.scss                 # .has-self-stretch-fill/.has-self-stretch-fixed img { width:100% / var(--kt-self-stretch-width) !important } — makes core/image's native Layout Grow/Fixed options actually resize the image, not just its flex slot; paired with the image-grow-fill extension
│   │   ├── image-hover-overlay.scss            # hover/focus-within reveal + editor preview for .kt-image-hover-overlay, paired with the image-hover-overlay extension
│   │   ├── kotlinskiwind.scss                  # hand-rolled Tailwind-like utility classes
│   │   ├── language-panel.scss                 # language switcher panel styling
│   │   ├── language.scss                       # language button styling
│   │   ├── lazy.scss                           # contact-form success/error state + lazy-load styles
│   │   ├── line-clamp.scss                     # .kt-line-clamp truncation + .kt-line-clamp-toggle gradient-text button, paired with the text-line-clamp extension
│   │   ├── link-card.scss                      # .kt-link-card hover/overflow treatment (+ --lift/--hover-surface modifiers) and .kt-pill-link hover, shared by the native-block link-card/pill patterns
│   │   ├── link-hover-effects.scss             # link hover-effect utility classes
│   │   ├── link.scss                           # link styling, underline-hover effect + exception lists
│   │   ├── list-checkmark.scss                 # .is-style-checkmark — the native core/list "Checkmark" Style (functions/list-style-variants.php): li::before layers background-color (chip) with a background-image checkmark (hardcoded per-mode hex, swapped via .light-mode/.dark-mode since a background-image can't read CSS custom properties), flex li so the chip stays top-aligned with the first line regardless of text wrapping
│   │   ├── load-more.scss                      # .kt-load-more-hidden + .kt-load-more__wrapper + .kt-load-more__button (incl. hover state), paired with the load-more extension
│   │   ├── logo-dim.scss                       # .kt-logo-dim--{cell,tile,tile-small} min-height sizing modifiers for collaborator/logo-wall grid cells; `&:hover`/`&:focus-within` also widens the image-filter-color extension's reveal trigger to the whole cell (plain ancestor :hover bubbling to `.has-reveal-color-on-hover img`, not figure-resizing) regardless of the image's own Fit/Grow/Fixed size (color treatment itself moved to the image-filter-color extension)
│   │   ├── mega-menu.scss                      # desktop mega-menu structure/positioning. .kt-mega-nav--blur-siblings blurs/dims inactive .kt-mega-nav__item links on hover via the mega-nav-blur-target mixin, paired with the navigation block's blurInactiveLinks toggle; mixin has two variants selected by whether .kt-mega-nav--blur-include-utility is also present — exclude (default, dropdown links only) or include .kt-mega-nav__item--utility (search/language panel items) in both the hover trigger and the blur target. Trigger/exclusion also key off mega-menu.ts's JS-maintained .has-open-panel (wrapper)/.is-active (item) classes, not just raw :hover — .kt-mega-nav__panels is a DOM sibling of .kt-mega-nav__item, not a descendant, so hovering the open dropdown panel itself would otherwise fall outside the :has(:hover) trigger and drop the blur. .is-active is deliberately excluded from the immediate :has(:hover) branch's own target exclusion (kept only on the separate .has-open-panel branch) — including it there let the previously-active item dodge re-blurring for the full 500ms SWITCH_DELAY when hopping directly between two dropdown items, since .is-active lags :hover by that JS timer. The .has-open-panel branch's own target also carries :not(:hover) — without it, that branch (which has no :hover awareness) kept re-blurring the newly-hovered item too, silently overriding the :hover branch's immediate exclusion since both share one OR'd declaration block
│   │   ├── mixins.scss                         # shared SCSS mixins (kt-panel-trigger, kt-not(), reveal-animation-base/reveal-opacity-only/reveal-fade-direction/reveal-flip-animation/reveal-generate-translate-distances/reveal-generate-flip-rotations shared by scroll-animations.scss + nav-reveal-animations.scss, kt-glow-spotlight/kt-glow-text-clip/kt-glow-reduced-motion-text-reset shared by hover-glow.scss, etc.)
│   │   ├── mobile-footer-menu.scss             # (critical bundle) fixed mobile bottom-nav menu
│   │   ├── app-shell.scss                      # mobile-only app shell: html/body locked to 100dvh, .wp-site-blocks is the scroller, mobile footer nav is an absolute glass overlay (in critical.scss)
│   │   ├── modal.scss                          # kt-modal overlay shell — fixed, z-index 99999, size variants, always-in-DOM
│   │   ├── nav.scss                            # main site header/nav layout, logo styling
│   │   ├── nav-reveal-animations.scss     # fade/flip -on-reveal classes (critical, header is always above the fold) sharing mixins.scss's reveal-* mixins with scroll-animations.scss; transition-delay reads the --reveal-delay custom property set per-block
│   │   ├── order.scss                          # responsive block-order utility styles (imported by critical.scss so order-mobile-* rules apply from the first paint)
│   │   ├── page.scss                           # generic page/post layout
│   │   ├── parallax-critical.scss              # parallax cover-block styling (critical split)
│   │   ├── parallax.scss                       # parallax cover-block styling (deferred split)
│   │   ├── plugins.scss                        # third-party plugin overrides
│   │   ├── prep-eyebrow.scss                   # .kt-prep-card__eyebrow pill (dot + tinted background/border) — paired with patterns/how-to-prepare-phase-cards.php only (the checkmark list itself moved to the generic list-checkmark.scss)
│   │   ├── project-card.scss                   # .kt-project-card outer shell + circular arrow-link button + tags line; image/title/button styling itself lives as block-supports attributes on templates/single-kt_project_card.html
│   │   ├── project-showcase-patterns.scss      # .kt-project-showcase--{bottom-peek,angled,faded-window__frames} — the 4 project-showcase-*.php patterns' own backgrounds/positioning (dark gradients, the faded-window frame's relative positioning context); the bottom fade itself now lives on device-frame.scss's own .kt-device-frame--angled (mask-image, same technique as --faded) instead of a hardcoded-rgba ::after here, so it reveals whatever's actually behind the frame instead of guessing a fixed dark overlay color that could mismatch the gradient underneath; the device bezels themselves are device-frame.scss's concern. `.kt-project-showcase--angled > .wp-block-group:first-child` gets position:relative;z-index:2 (structural child selector, not a className, so it also retroactively fixes already-published pages using this pattern) since the absolutely-positioned .kt-device-frame--angled otherwise paints over the heading/copy once real (longer) content wraps past the short placeholder text's line count; both --angled and --faded-window__frames fall back to static, full-width, untransformed device-frame stacking under $breakpoint-mobile
│   │   ├── responsive-grid-columns.scss        # .kt-has-responsive-grid-columns.is-layout-grid — per-breakpoint grid-template-columns: repeat(var(--kt-grid-columns-{device}), minmax(0, 1fr)), each falling back to the next larger breakpoint's variable when unset; paired with the responsive-grid-columns extension + functions/responsive-grid-columns.php
│   │   ├── responsive-height.scss              # .kt-has-responsive-height-{desktop,tablet,mobile} utility classes
│   │   ├── responsive-width.scss               # .kt-has-responsive-width utility class
│   │   ├── scroll-animations-critical.scss     # scroll entrance animation mixins (critical split)
│   │   ├── scroll-animations.scss              # scroll entrance animation mixins (deferred split)
│   │   ├── content-visibility.scss             # .kt-cv-auto { content-visibility:auto; contain-intrinsic-size:auto 900px } (main.css)
│   │   ├── scroll.scss                         # scroll-to-top button + progress ring
│   │   ├── not-found.scss                      # critical: .kt-not-found hero (inline SVG art, title, text, button) for not-found-dynamic, token-only, centered and responsive
│   │   ├── search-panel.scss                   # search dropdown panel + modal, popular-pages list
│   │   ├── search-results-grid.scss            # .kt-search-results-grid card/title/excerpt/meta/button BEM classes for search-results-dynamic, same shape as blog-topics-grid.scss (color custom properties, button :hover state with its own hover vars falling back to normal-state vars); replaced the old .search-result-grid 1-2-column list layout. .kt-search-results-grid__image-link forces a 16:9 aspect-ratio box (overflow:hidden) that both .kt-search-results-grid__image (object-fit:cover) and .kt-search-results-grid__image-placeholder fill identically, so every card in a row is the same height; .kt-search-results-grid__badge/__tag are flat tinted pills (no gradient border), replacing the sitewide kt-gradient-pill class previously used here. .kt-search-results-grid__card also uses the shared hover.compose mixin, same reason as blog-topics-grid.scss's __card
│   │   ├── search.scss                         # search form/input styling + pagination
│   │   ├── shortcodes.scss                     # empty placeholder file
│   │   ├── social.scss                         # social nav/menu block styling
│   │   ├── step-timeline.scss                  # .kt-timeline-rail/-badge/-connector rail layout for patterns/how-to-prepare-timeline.php
│   │   ├── submenu.scss                        # mobile/dropdown submenu tree styling
│   │   ├── svg-support.scss                    # .wp-block-image svg{max-width:100%;height:auto} — mirrors WP core's own .wp-block-image img rule, which only matches an <img> tag; functions/svg-support.php inlines uploaded SVGs into a literal <svg>, which otherwise escapes that safety net entirely and renders at the file's own raw width/height regardless of its column's actual available width
│   │   ├── tailwind.scss                       # small text-shadow utility classes
│   │   ├── text-justify.scss                   # .has-text-align-justify utility
│   │   ├── theme-colors.scss                   # adaptive color vars + gradient-text/gradient-border-bg mixins (gradient-border itself lives in mixins.scss)
│   │   ├── theme.scss                          # theme-switcher component styling
│   │   ├── timeline.scss                       # vertical career-timeline pattern styling
│   │   └── variables.scss                      # SCSS breakpoint variables, imported by ~20 partials
│   ├── types/                                  # TS type shims/augmentations
│   │   ├── swiper-bundle.d.ts
│   │   └── wp-block-editor-augment.d.ts
│   ├── utils/                                  # shared TS helpers reused across blocks/scripts
│   │   ├── carousel/bannerSwiperModules.ts      # the named Swiper modules the banner carousel imports (keeps the shared swiper chunk small)
│   │   ├── carousel/loadSwiperStyles.ts         # loads swiper/css plus only the module/effect CSS a carousel uses
│   │   ├── when-idle.ts                        # whenIdle(): runs a callback via requestIdleCallback after the load event (setTimeout fallback) for non-critical scripts
│   │   ├── load-when-present.ts                # runs a dynamic import() loader once a selector matches, with one shared MutationObserver for elements inserted later (load-more, modals)
│   │   ├── accessibility-motion.ts             # isAccessibilityMotionStopped()/onAccessibilityMotionChange() — reads the accessibility plugin's Stop animations signal (html.ka11y-stop-animations, window.kotlinskidevA11yMotion, kotlinskidev-a11y:motion event); no-op when the plugin is absent
│   │   ├── accessibility-motion.test.ts
│   │   ├── carousel/pauseOnMotionStop.ts       # pauseAutoplayOnMotionStop(swiper): stops Swiper autoplay while Stop animations is on and restarts it after
│   │   ├── carousel/pauseOnMotionStop.test.ts
│   │   ├── in-view-band.ts                     # readInViewBandConfig()/bandRootMargin()/observeCentreBand() — shared centre-band settings (window.kotlinskiTheme.inViewBand) and exclusive centre-most IntersectionObserver (sticky: holds the active element across empty bands, debounced 150 ms switch, clears on leaving the viewport via a second observer) used by in-view-hover.ts and feature-card-canvas
│   │   ├── in-view-band.test.ts
│   │   ├── responsive-media.ts                 # currentDevice() and applyResponsiveVideo(): picks the video source/poster for the viewport from data-kt-src-*/data-kt-poster-*
│   │   ├── rest.ts                             # REST_NAMESPACE and restPath() — the only place a REST path may be written in src/ (ESLint enforces it)
│   │   ├── webpack-public-path.ts              # sets __webpack_public_path__ from window.kotlinskiTheme.themeUrl so async chunks (the shared Swiper chunk) resolve against the theme build folder even when Asset CleanUp serves the page script from its cache folder
│   │   ├── carousel/
│   │   │   ├── CarouselPanel.tsx               # shared carousel settings InspectorControls panel
│   │   │   ├── _carousel-nav.scss              # shared carousel nav-arrow/pagination SCSS partial
│   │   │   ├── buildConfig.ts                  # builds a Swiper config object from block attributes
│   │   │   ├── effectModules.ts                # loadEffectModules(): dynamically imports only the Swiper effect module (fade/cube/coverflow/flip/cards) a carousel uses, each in its own chunk
│   │   │   ├── initSwiper.ts                   # instantiates Swiper with Navigation/Pagination/Keyboard/Autoplay plus any caller-supplied effectModules
│   │   │   └── types.ts                        # CarouselSettings TS interface shared by carousel blocks
│   │   ├── class-picker/
│   │   │   ├── index.tsx                       # editor HOC: checkbox-list InspectorControls for custom class toggling
│   │   │   └── style.scss                      # styling for the class-picker inspector panel
│   │   ├── zoom/
│   │   │   ├── attachImageZoom.ts              # pinch-to-zoom/pan gesture handler for image lightbox, composed from the three modules below
│   │   │   ├── zoom-mouse.ts                   # click-to-zoom and drag-to-pan mouse handlers
│   │   │   ├── zoom-touch.ts                   # pinch and pan touch handlers
│   │   │   └── zoom-view.ts                    # zoom state, transform application and reset shared by both handlers
│   │   ├── animation-options.ts            # ANIMATION_TRANSLATE_OPTIONS + buildAnimationTypeOptions()/supportsDistanceControl() shared by scroll-animations/index.tsx + nav-reveal-animation/index.tsx so neither duplicates the animation type/distance option lists
│   │   ├── dropdown-panel.ts                   # generic trigger/modal dropdown-panel controller (used by language-panel.ts + search-panel.ts); dispatches kt:nav-panel-open/-close on the modal element so nav-reveal.ts can stagger its contents in, same mechanism as the mega-menu/hamburger
│   │   ├── dynamic-preview-blocks.ts           # DYNAMIC_PREVIEW_BLOCKS: PHP-only ServerSideRender blocks (city-grid, city-map) excluded from every sitewide unconditional attribute-injecting editor filter, since WP's block-renderer REST schema rejects any attribute the block's own PHP schema doesn't declare
│   │   ├── nav-reveal-events.ts           # NAV_PANEL_OPEN_EVENT/NAV_PANEL_CLOSE_EVENT constants + dispatchNavPanelOpen()/dispatchNavPanelClose() CustomEvent helpers shared by hamburger.ts, mega-menu.ts, and scripts/nav-reveal.ts
│   │   ├── panel-coordinator.ts                # registry: opening one panel closes all others
│   │   ├── block-filter-types.ts               # BlockSettings/BlockEditProps/ExtraProps types and appendClassName() shared by the cross-cutting editor filters
│   │   ├── core-entity-records.ts              # selectCoreEntityRecords(): typed core-data getEntityRecords call for useSelect callbacks
│   │   ├── modal-options.ts                    # buildModalOptions(): kt_modal option list with the Loading placeholder
│   │   ├── responsive-breakpoints.ts           # Window.kotlinskidevBreakpoints typing, getBreakpoints(), RESPONSIVE_DEVICES
│   │   ├── responsive-device-panel.tsx         # DeviceSettingsCard + AdvancedDevicePanel: shared Desktop/Tablet/Mobile panel shell of responsive-display/width/height/spacing
│   │   ├── test-support/filter-characterization.tsx # Jest helpers: block matrix and registration/extraProps/BlockListBlock/BlockEdit characterization used by the filter snapshot tests
│   │   ├── modal-trigger-events.ts             # onModalTriggerInside(): runs a handler on kt-modal:open/kt-modal:close when the trigger is inside a container (marquee, slider)
│   │   ├── scroll-lock.ts                      # reference-counted documentElement scroll-lock
│   │   ├── speed-dial-blocks.ts                # SPEED_DIAL_BLOCKS: block names shared by the editor-extension filters
│   │   └── storybook-edit-props.ts             # Storybook-only helpers: getDefaultAttributes()/buildEditProps() build story args from block.json; useInteractiveAttributes() wires setAttributes to useArgs() + logs via storybook/actions; RealBlockEdit renders a block through @wordpress/block-editor's real BlockEdit dispatcher (not the bare Edit function) — required for InspectorControls.Slot to show Fill content and for editor.BlockEdit filters to fire
│   ├── admin-bar.ts                            # entry: imports admin-bar.scss only
│   ├── critical-certificate.scss               # per-block critical CSS fragment: certificate.scss + link-card.scss, inlined only on pages containing kotlinskidev/certificate (see functions/critical-css-fragments.php)
│   ├── critical-certificate.ts                 # entry: critical-certificate fragment — CSS-only, imports critical-certificate.scss, no JS behavior
│   ├── critical-search.scss                    # per-template critical CSS fragment: search.scss, inlined only on the search results page (driven by is_search(), not has_block() — these blocks live in templates/search.html, not post content); see functions/critical-css-fragments.php
│   ├── critical-search.ts                      # entry: critical-search fragment — CSS-only, imports critical-search.scss, no JS behavior
│   ├── block-styles.json                       # single registry of on-demand stylesheets (handle → src, blocks, classes, templates, deps, inline/always), read by webpack (one build/css/blocks/<handle>.css each) and by functions/block-styles.php
│   ├── button-style-variants.json              # the core/button Style variant names, shared by functions/button-style-variants.php and its jest test
│   ├── critical.scss                           # critical (above-the-fold) SCSS bundle entry — base only (tokens, layout, header, closed-state panels, the safelisted kotlinskiwind utilities); block/template CSS lives in the src/block-styles.json registry
│   ├── critical.ts                             # entry: critical bundle — theme class applied early to avoid flash
│   ├── critical/                               # critical-bundle modules imported by critical.ts
│   │   ├── consent-preshow.ts                  # adds html.kt-cmplz-pending for first-time visitors (no cmplz_banner-status cookie, no DNT/GPC, no kt-cmplz-skip meta); releases once Complianz shows the banner, on cmplz events, or 8 s after load; dispatches kt-cmplz-released
│   ├── editor.ts                               # entry: block-editor-only bundle; also imports scripts/canvas-background/init.ts directly (not just blocks/canvas-background/index) so the canvas-background mount/animate engine runs inside wp-admin too, needed for ServerSideRender-rendered dynamic blocks (e.g. kotlinskidev/certificate) whose canvasSceneId markup is injected server-side into the editor preview but was otherwise never picked up
│   ├── index.scss                              # deferred (non-critical) SCSS bundle entry — only partials needed site-wide (or under 1 KB); block-bound partials moved to the registry
│   ├── editor-content.scss                     # aggregate of every partial (incl. the full kotlinskiwind set and panels) → build/css/main-all.css, used by add_editor_style() and Storybook so the editor always has all styles
│   ├── panels.scss                             # open-state CSS of the mega menu, search panel and language panel (always enqueued, deferred — panels open only after interaction)
│   ├── index.ts                                # entry: main frontend bundle
│   └── test-globals.d.ts                       # Jest global type shims
├── styles/                                     # 9 colour-scheme variation JSON files
│   ├── blue.json                               # colour scheme variation
│   ├── champagne-gold.json                     # colour scheme variation
│   ├── cyber-cyan.json                         # colour scheme variation
│   ├── deep-indigo.json                        # colour scheme variation
│   ├── emerald-forest.json                     # colour scheme variation
│   ├── green.json                              # colour scheme variation
│   ├── ocean-teal.json                         # colour scheme variation
│   ├── rose-pink.json                          # colour scheme variation
│   └── sunset-orange.json                      # colour scheme variation
├── templates/                                  # 15 FSE block templates
│   ├── 404.html                                # 404 page shell (header, main.main-wrapper with the header+breadcrumbs offset padding, not-found-dynamic + popular-content-dynamic, footer) — replaced the classic 404.php so .wp-site-blocks, the footer and the mobile bottom nav exist on 404s
│   ├── article.html                            # single blog post
│   ├── articles.html                           # blog archive/hub
│   ├── blank-with-header-footer.html           # canvas with header/footer, empty content area
│   ├── blank.html                              # bare canvas, no header/footer
│   ├── category.html                           # category archive
│   ├── index.html                              # homepage
│   ├── page-search.html                        # standalone /search//szukaj/ page shell (header/form/popular-content/recently-viewed dynamic blocks, no search-results-dynamic — the page has no query of its own, kotlinskidev_redirect_search_page_query() bounces any real ?s= to the homepage's real search flow instead); resolved via block-theme hierarchy for the "search" slug (English) and explicit `_wp_page_template: page-search` postmeta for "szukaj" (Polish), replacing the old page-search.php classic template + functions/search-page-styles.php workaround file it needed (deleted — real FSE rendering doesn't miss block styles the way manual do_blocks() calls did). Opening this template in the Site Editor silently creates a wp_template DB customization row shadowing the file from then on — `wp post delete <id> --force` to reset back to the file whenever the file changes and the live site doesn't reflect it
│   ├── page.html                               # generic page
│   ├── search.html                             # search results
│   ├── single-kt_article_card.html             # shared article-card layout — image/paragraph/button bound to per-card post-meta via core/post-meta bindings; edited once here, propagates to every kotlinskidev/article-card embed (rendered via kotlinskidev_render_article_card_embed(), functions/article-card.php, not the default single-post template flow)
│   ├── single-kt_certificate.html              # layout for the kt_certificate CPT's own direct single-post view (/kt_certificate/{slug}/) — core/post-featured-image + core/post-title plus core/post-meta-bound issuer/issued-date paragraphs and a verify-link button (cert_verify_url); NOT used by kotlinskidev/certificate embeds, which render via plain PHP string builders in functions/certificate.php instead
│   ├── single-kt_project_card.html             # shared project-card layout — core/post-featured-image + core/post-title (context-aware, no meta duplication) plus a core/post-meta-bound arrow-link button (project_url) and tags paragraph (project_tags); edited once here, propagates to every kotlinskidev/project-card embed (rendered via kotlinskidev_render_project_card_embed(), functions/project-card.php)
│   ├── single-service_location.html            # shared city landing page for every language — fully editable in the Site Editor (reorder, Style panel, insert blocks); language-varying text/links use kotlinskidev/translated-text (resolved via pll__()) instead of a per-language duplicate template; city mentions bound to the "city" post-meta so one edit updates every city page
│   └── tag.html                                # tag archive
├── tests/                                      # JS/PHP unit, PHP integration, and Playwright e2e — see docs/testing.md for the full layer breakdown
│   ├── Pest.php                                # PHP unit bootstrap — stubs add_action/add_filter for Brain Monkey + a minimal WP_HTML_Tag_Processor (tests/TestCase.php extends this setup)
│   ├── TestCase.php                            # base class for all PHP unit tests
│   ├── Unit/                                   # 91 PHP unit test files (incl. ThemeUpdaterTest.php for functions/theme-updater.php, SpeedDialTest.php for functions/speed-dial.php) (incl. ContactFormAttachmentsTest.php for functions/contact-form-attachments.php, MailFailureAlertsTest.php for functions/mail-failure-alerts.php, GoogleMapsRenderTest.php for the maps consent placeholder) (Pest 5 + Brain Monkey), one per functions/*.php|includes/*.php module + selected src/blocks/**/render.php files
│   ├── e2e/                                    # Playwright, run via `npm run test:e2e` (wp-scripts test-playwright) against the live LocalWP site, never wp-env
│   │   ├── .env                                # WP_TEST_ADMIN_USER/PASSWORD for authenticated specs — gitignored
│   │   ├── .env.example                        # documents the required .env keys, committed
│   │   ├── global-setup.js                     # logs in once via /login/, saves session to artifacts/.auth/admin.json; no-ops with a warning if credentials are absent
│   │   ├── utils.ts                            # shared content-agnostic helpers: acceptCookies, clickAndExpectNavigation, getFirstLiveLink, NOT_CURRENT_PAGE
│   │   ├── wp-cli.ts                           # WP-CLI fixture helpers: createFixturePage/deleteFixturePage/createFixturePost/deleteFixturePostsByType/deletePost/getPostUrl/getRegisteredPatterns
│   │   ├── homepage.spec.ts                    # smoke test — homepage loads
│   │   ├── header.spec.ts                      # 31 tests — parts/header.html (mega-nav, search/language dropdowns, hamburger overlay, sticky header)
│   │   ├── footer.spec.ts                      # 9 tests — parts/footer.html (nav grid, brand block, copyrights, scroll-to-top, mobile bottom nav)
│   │   ├── consent-mode.spec.ts                # 5 tests — functions/tracking-scripts.php's GA4 Consent Mode v2: gtag.js loads with every signal denied by default, accept-all/deny-all/statistics-only/marketing-only each drive the real Complianz banner and assert the resulting gtag consent update — regression guard for a Complianz plugin update silently breaking consent gating
│   │   ├── animated-counter.spec.ts            # frontend — kotlinskidev/animated-counter block extension
│   │   ├── banner-carousel.spec.ts             # frontend — kotlinskidev/banner-carousel block
│   │   ├── canvas-background.spec.ts           # frontend — kt_canvas_scene + canvasSceneId render_block pipeline: data-canvas-recipe attribute, canvas mounts once in view, single static frame under reduced motion vs. a genuinely changing frame under no-preference (screenshot-buffer equality, not pixel-diffing)
│   │   ├── cover-lazy-loading.spec.ts          # frontend — kotlinskidev/cover-lazy-loading block extension
│   │   ├── gallery-lightbox.spec.ts            # frontend — kotlinskidev/gallery-lightbox block
│   │   ├── hover-animation-controls.spec.ts    # frontend — kotlinskidev/hover-animation-controls block extension
│   │   ├── layout-header-offset.spec.ts        # --kt-header-height/--kt-breadcrumbs-height CSS custom properties (global.scss): both always resolve to valid unit-bearing lengths (regression guard for a past bare-zero calc() type mismatch that silently zeroed out <main>'s padding-top sitewide), homepage gets header-height only, a regular page with breadcrumbs gets header+breadcrumbs combined, content never overlaps the fixed breadcrumbs bar
│   │   ├── mobile-footer-nav-gsap-transform.spec.ts  # regression guard — on a page with a GSAP-pinned scroll-section, .mobile-footer-nav (parts/footer.html, position:fixed) stays viewport-relative (no transformed ancestor breaking its containing block), spans the full viewport width (not shrunk by a stray max-width:fit-content), and is the real topmost hit-testable element at its own center point; searches live content for a page with a scroll-section block, per this project's content-agnostic testing convention
│   │   ├── model-viewer.spec.ts                # frontend — kotlinskidev/model-viewer block (real WebGL via headless Chromium: load, click/keyboard toggle, reduced-motion)
│   │   ├── not-found.spec.ts                   # frontend — 404 page: HTTP 404, single h1, footer/mobile bottom nav, .wp-site-blocks scroller at 428px, no horizontal overflow, English heading under /en/
│   │   ├── parallax.spec.ts                    # frontend — kotlinskidev/parallax block extension
│   │   ├── protected-content.spec.ts           # frontend — kotlinskidev/protected-content block
│   │   ├── responsive-display.spec.ts          # frontend — kotlinskidev/responsive-display block extension
│   │   ├── responsive-order.spec.ts            # frontend — kotlinskidev/responsive-order block extension
│   │   ├── scroll-animations.spec.ts           # frontend — kotlinskidev/scroll-animations block extension
│   │   ├── slider.spec.ts                      # frontend — wpe/slider block: continuousAutoplay (start-on-visible, freeze/resume on hover-focus-click, no snap), regular autoplay, pagination, progress circle
│   │   ├── speed-dial.spec.ts                  # frontend — kotlinskidev/speed-dial in the footer: toggle open/close, keyboard, 44px targets, mobile overlap; accessibility-plugin case skips when no accessibility item is rendered
│   │   ├── service-location.spec.ts            # frontend — city post-meta binding resolves to real text (not the raw placeholder), gradient-text applied to exactly the 3 contrast-safe city mentions, per-city map iframe, PL/EN Polylang pair (skips if none currently published); FAQ sticky-left column stays visible once scrolled deep into its row after opening every accordion (native position:sticky regression guard)
│   │   └── editor/                             # authenticated specs — opt in per-file via test.use({ storageState })
│   │       ├── site-editor.spec.ts             # confirms the Site Editor loads under the test account instead of redirecting to login
│   │       ├── patterns-validity.spec.ts       # one test per registered theme pattern — asserts none trigger Gutenberg's "Block contains unexpected or invalid content." warning
│   │       ├── service-location.spec.ts        # single-service_location template canvas exposes multiple distinct role="document" blocks (not one opaque preview — see .claude/rules/testing.md for why block wrappers aren't role="heading"/"group"); City Details panel loads with a non-empty value on a real post
│   │       ├── speed-dial.spec.ts              # insert the block, 3 default items, add/reorder a url item, save and reload without an invalid-block warning
│   │       └── {block}.spec.ts                 # editor-side counterpart to each frontend block spec above (animated-counter, banner-carousel, canvas-background, cover-lazy-loading, gallery-lightbox, hover-animation-controls, parallax, protected-content, responsive-display, responsive-order, scroll-animations)
│   └── integration/                            # PHP integration (Pest + wp-phpunit + WP_UnitTestCase) — own isolated toolchain (Pest 1.23/PHPUnit 9.6), separate composer.json/vendor from the root
│       ├── Pest.php                            # integration-suite bootstrap
│       ├── TestCase.php                        # extends WP_UnitTestCase
│       ├── bootstrap.php                       # boots wp-phpunit against a dedicated kotlinskidev_test MySQL database
│       └── tests/                              # 75 test files, one per functions/*.php|includes/*.php module needing real WP_Query/DOM/admin-page coverage
├── .env
├── .env.example
├── .envrc
├── .mcp.json
├── .nvmrc
├── .prettierignore
├── .prettierrc.json
├── .storybook/                                 # Storybook config (react-webpack5) — documents src/blocks/*/*.stories.tsx in isolation; run npm run storybook / build-storybook; mock-server-side-render.tsx aliases @wordpress/server-side-render to per-block static mock HTML (BLOCK_MOCKS map) since Storybook has no WP REST backend to call, sourcing photos from mock-assets.ts (real theme assets/images/*.webp — logo.webp blurs badly once scaled into a full-size card, so use the larger photos instead); exports BreadcrumbsRouteContext so a block whose real markup varies by page (not by any block attribute — breadcrumbs' trail depends on is_category()/is_single()/is_page(), never on an attribute) can pick a mock variant per-story instead of per-control; mock-media-upload.tsx registers a fake editor.MediaUpload filter + dispatches core/block-editor's mediaUpload setting, since @wordpress/block-editor's real MediaUpload is a `() => null` placeholder outside a full WP admin bootstrap and MediaUploadCheck hides its children without that setting; preview.tsx imports the real src/critical.scss + src/index.scss (all frontend SCSS, not just editor overrides) plus @wordpress/block-library's compiled CSS for core-block base styles, toggles html.light-mode/dark-mode (not body — theme-colors.scss's color-scheme rules target html) via a Theme toolbar, and defines custom mobile/breakpoint-edge/desktop viewport presets; frame.scss makes the Story+Inspector layout stack under the theme's own 782px breakpoint instead of staying side-by-side
├── 500.html                                    # static PWA offline/error fallback
├── CHANGELOG.md                                # Keep a Changelog + semver history
├── CLAUDE.md                                   # Claude Code project instructions
├── composer.json                               # PHP runtime + dev dependencies (sentry/sentry is the only runtime one; rest is require-dev tooling)
├── composer.lock
├── docker-compose.sonar.yml                    # optional, not used by CI — persistent local SonarQube (named volumes, so data survives `docker compose down`) for a real dashboard; run via npm run sonar:up/scan/logs/down (README's "Local SonarQube" section), separate from .github/workflows/sonarqube.yml's throwaway ephemeral container
├── README.md                                   # project overview + npm commands
├── content.php                                 # legacy classic-theme partial
├── footer.php                                  # legacy classic-theme footer (superseded by parts/footer.html)
├── functions.php                               # thin require_once loader for functions/
├── header.php                                  # doctype/head/wp_head() + <body <?php body_class(); ?>>/wp_body_open() — no longer used by any template, kept as a leftover
├── index.php                                   # classic-theme fallback (WP resolves templates/*.html first)
├── offline.html                                # PWA offline fallback page
├── package-lock.json                           # npm lockfile
├── package.json                                # npm scripts + dependencies, theme version
├── page.php                                    # legacy classic-theme page template
├── screenshot.png                              # theme directory screenshot
├── single.php                                  # legacy classic-theme single-post template
├── sonar-project.properties                    # SonarQube Community Edition config, scanned by the root `.github/workflows/sonarqube.yml` ephemeral-service-container job (ports 9000, generated one-shot token — no persisted Sonar server/history); also holds `sonar.issue.ignore.multicriteria` entries for confirmed false positives (read fresh from this file every scan, unlike marking "won't fix" in Sonar's own UI, which the throwaway server would lose immediately)
├── style.css                                   # WP theme header (Name/Version/Description) + minimal CSS
├── tailwind.config.js                          # Tailwind JIT config (see Known Issues — build step unclear)
├── tailwind.css                                # Tailwind entry (base import commented out)
├── theme.json                                  # global styles/settings: palette, spacing, typography
├── tsconfig.json                               # strict TS config, @utils/* alias
└── webpack.config.js                           # extends @wordpress/scripts defaults, per-block entries
```

## Known Issues / Cleanup Candidates

Found while compiling this reference — not fixed, just flagged:

1. **`patterns/header-default.php` appears orphaned** — contains unresolved placeholder shortcodes (`[theme_shortcode_here]`, `[language_shortcode_here]`), not referenced anywhere except itself. `parts/header.html` is hand-built with blocks directly, not via this pattern.
2. **Three blocks don't use the `kotlinskidev/` namespace**: `googlemaps/google-maps-block`, `contact-form-ts/form`, `wpe/slider` — intentional/working, but inconsistent with the rest of the theme's naming.
3. **README claims `npm run build` runs a two-step "Webpack + Tailwind minification" build**; the actual `build` script is plain `wp-scripts build` with no visible Tailwind step. Either stale README or a step that moved elsewhere.
4. **`src/styles/shortcodes.scss` is an empty placeholder file.**
5. **`index.php`, `page.php`, `single.php`, `content.php` are dead** — superseded by `templates/*.html`, and each references template parts (`get_template_part('nav')`, `content-page.php`) that don't exist in this theme, confirming they're unreachable leftovers rather than live fallbacks. `header.php` and `footer.php` are dead too: since `404.php` was replaced by `templates/404.html` no classic template override is left. `patterns/template-404.php` is now unused but still appears in the inserter.
