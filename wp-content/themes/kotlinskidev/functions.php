<?php
// Include theme setup functions
require_once get_template_directory() . '/functions/theme-setup.php';
require_once get_template_directory() . '/functions/jquery-gate.php';

// Disable native browser scroll restoration before first paint, so our own controlled restore in restoration.ts is the only thing that moves scrollY on load/reload
require_once get_template_directory() . '/functions/scroll-restoration.php';

// Cache manager — must load before any file that reads/writes transients
require_once get_template_directory() . '/functions/rest-routes.php';
require_once get_template_directory() . '/functions/ard-manifest.php';
require_once get_template_directory() . '/functions/cache.php';

require_once get_template_directory() . '/functions/theme-updater.php';

require_once get_template_directory() . '/functions/speed-dial.php';
require_once get_template_directory() . '/functions/pwa-plugin.php';

require_once get_template_directory() . '/functions/in-view-hover.php';

require_once get_template_directory() . '/functions/content-visibility.php';

require_once get_template_directory() . '/functions/animated-webp.php';

require_once get_template_directory() . '/functions/block-styles.php';

require_once get_template_directory() . '/functions/app-shell.php';
require_once get_template_directory() . '/functions/mobile-parallax.php';

require_once get_template_directory() . '/functions/above-fold-media.php';
require_once get_template_directory() . '/functions/image-dimensions.php';
require_once get_template_directory() . '/functions/viewport-deferred-images.php';

// Sitewide feature on/off switches (Settings → Customization) — loaded early so every feature module below can gate its own registration
require_once get_template_directory() . '/functions/feature-toggles.php';
kotlinskidev_migrate_feature_toggles();

// Named site values (Settings → kotlinski.dev → Site values) and the {token:key} render_block replacement
require_once get_template_directory() . '/functions/site-values.php';

// Article table of contents: heading parser, per-post memo, and missing heading id injection
if ( kotlinskidev_feature_enabled( 'article_toc' ) ) {
    require_once get_template_directory() . '/functions/article-toc.php';
}

// Truncates wp-content/debug.log once it exceeds 5MB, under WP_DEBUG only — prevents unbounded log growth from degrading every request over time
require_once get_template_directory() . '/functions/debug-log-rotation.php';

// Sentry error monitoring — loaded early so it can catch fatals from anything that follows
require_once get_template_directory() . '/functions/error-monitoring.php';

// Build-output path/URL helpers (build/js, build/css) — used by any module that enqueues or reads compiled assets
require_once get_template_directory() . '/functions/asset-paths.php';

// HTTP security response headers (CSP, Referrer-Policy, Permissions-Policy)
require_once get_template_directory() . '/functions/security-headers.php';

require_once get_template_directory() . '/functions/live-link-https.php';

// Include internationalization functions
require_once get_template_directory() . '/includes/i18n.php';

// Register custom blocks via block.json
require_once get_template_directory() . '/functions/blocks.php';
require_once get_template_directory() . '/functions/navigation-render.php';

// Register core/button style variants (Fill/Outline/Gradient Outline x light/dark/adaptive/adaptive-contrast)
require_once get_template_directory() . '/functions/button-style-variants.php';

// Register core/list style variants (Checkmark)
require_once get_template_directory() . '/functions/list-style-variants.php';

// Manageable modal content system: kt_modal CPT, link triggers, footer render
require_once get_template_directory() . '/functions/modals.php';

// Opens a manageable modal when a wpe/slider slide (core/cover, .swiper-slide) is clicked
require_once get_template_directory() . '/functions/slider-modal-trigger.php';
require_once get_template_directory() . '/functions/device-frame-lightbox.php';
require_once get_template_directory() . '/functions/feature-card-canvas.php';

// Text shadow style support for any block with native shadow support
require_once get_template_directory() . '/functions/text-shadow-support.php';

require_once get_template_directory() . '/functions/text-line-clamp.php';

require_once get_template_directory() . '/functions/deferred-block-assets.php';

require_once get_template_directory() . '/functions/critical-css-fragments.php';

// Include script and style enqueue functions
require_once get_template_directory() . '/functions/enqueue-scripts.php';

require_once get_template_directory() . '/functions/consent-banner-critical.php';

require_once get_template_directory() . '/functions/cloudflare-beacon.php';

// Admin bar style overrides — loaded only when the bar is visible
require_once get_template_directory() . '/functions/admin-bar-styles.php';

// Include customizer settings and functions
require_once get_template_directory() . '/functions/customizer.php';
require_once get_template_directory() . '/functions/footer-layout.php';

// Include logo functions
require_once get_template_directory() . '/functions/site-identity.php';

require_once get_template_directory() . '/functions/image-link-accessibility.php';

// Include maintenance settings and functions
require_once get_template_directory() . '/functions/maintenance.php';

// Load custom block patterns
require_once get_template_directory() . '/functions/patterns.php';

// Load responsive breakpoints helper
require_once get_template_directory() . '/functions/breakpoints.php';

// Load breadcrumb trail builder
require_once get_template_directory() . '/functions/breadcrumbs.php';

// Load anchor scroll offset settings
require_once get_template_directory() . '/functions/scroll-offset.php';

// Load responsive order controls
require_once get_template_directory() . '/functions/responsive-order.php';

// Load protected content functionality
require_once get_template_directory() . '/functions/protection-helpers.php';

// Allow theme.json CSS custom properties inside gradient() values through wp_kses_post()
require_once get_template_directory() . '/functions/safe-css-gradient-vars.php';

// Load responsive display controls
require_once get_template_directory() . '/functions/responsive-display.php';

// Load responsive width controls
require_once get_template_directory() . '/functions/responsive-width.php';

// Load responsive min-height controls
require_once get_template_directory() . '/functions/responsive-height.php';

// Load per-breakpoint Grid column-count overrides
require_once get_template_directory() . '/functions/responsive-grid-columns.php';

// Precise per-breakpoint Grid divider-line edge exclusion (needs the real child count, computed server-side)
require_once get_template_directory() . '/functions/group-divider.php';

// Load per-block custom CSS custom-property controls (icon/image SVG theming)
require_once get_template_directory() . '/functions/custom-css-vars.php';

// Load load-more (progressive reveal) controls
require_once get_template_directory() . '/functions/load-more.php';

// Load universal gradient-border support
require_once get_template_directory() . '/functions/border-gradient.php';
require_once get_template_directory() . '/functions/text-gradient.php';
require_once get_template_directory() . '/functions/nav-reveal-render.php';
require_once get_template_directory() . '/functions/scroll-animation-render.php';
require_once get_template_directory() . '/functions/scroll-section-pin-boundary-render.php';
require_once get_template_directory() . '/functions/group-link.php';
require_once get_template_directory() . '/functions/image-hover-overlay.php';

// Load responsive spacing controls
require_once get_template_directory() . '/functions/responsive-style-dedupe.php';
require_once get_template_directory() . '/functions/responsive-spacing.php';

// Load responsive font size controls
require_once get_template_directory() . '/functions/responsive-font-size.php';

// Load contact form submission handler
require_once get_template_directory() . '/functions/contact-form.php';
require_once get_template_directory() . '/functions/contact-form-submissions.php';
require_once get_template_directory() . '/functions/contact-form-attachments.php';
require_once get_template_directory() . '/functions/mail-failure-alerts.php';

// Load link hover effects controls
require_once get_template_directory() . '/functions/link-hover-effects.php';

// Load active-page link state controls
require_once get_template_directory() . '/functions/active-link-state.php';

// Inject tabindex="-1" on the main content wrapper at render time (skip-link focus target)
require_once get_template_directory() . '/functions/main-content-focus.php';

require_once get_template_directory() . '/functions/faq-layout.php';

// Load Facebook Pixel / Google Analytics tracking scripts
require_once get_template_directory() . '/functions/tracking-scripts.php';

// Load custom GA4/Meta event tracking toggles (Settings -> Tracking)
require_once get_template_directory() . '/functions/analytics-events.php';

// Load parallax frontend support
require_once get_template_directory() . '/includes/parallax-frontend.php';

// Load custom login page
require_once get_template_directory() . '/functions/login.php';

// ======== Shortcodes ========

// Load scroll to top
require_once get_template_directory() . '/functions/scroll-top-top.php';

// (i18n already loaded above)

// Copyrights
require_once get_template_directory() . '/functions/copyrights.php';

// Language switcher
require_once get_template_directory() . '/functions/language-switcher.php';

// Theme switcher
require_once get_template_directory() . '/functions/theme-switcher.php';

// Page loader
require_once get_template_directory() . '/functions/page-loader.php';
require_once get_template_directory() . '/functions/view-transitions.php';


// Banner carousel
require_once get_template_directory() . '/functions/banner-slider.php';

// Hover animations
require_once get_template_directory() . '/includes/hover-animations.php';
require_once get_template_directory() . '/functions/canvas/render.php';
require_once get_template_directory() . '/functions/background-effects/render.php';
require_once get_template_directory() . '/functions/position-z-index.php';

// Video poster cover block
require_once get_template_directory() . '/functions/video-poster.php';

if ( kotlinskidev_feature_enabled( 'cover_video_controls' ) ) {
    require_once get_template_directory() . '/functions/cover-video-controls.php';
}
require_once get_template_directory() . '/functions/responsive-media.php';

// Cover image classes for lazy loading control
require_once get_template_directory() . '/functions/cover-image-classes.php';

// Polylang accessibility fixes
require_once get_template_directory() . '/functions/polylang-accessibility.php';

// SVG gradient defs for icon fill effects
require_once get_template_directory() . '/functions/svg-gradient-defs.php';
require_once get_template_directory() . '/functions/palette-duotone.php';
require_once get_template_directory() . '/functions/theme-json-trim-presets.php';

// Polylang-translatable post types (wp_navigation, wp_block) and slug-based translated post resolution
require_once get_template_directory() . '/functions/polylang-content-resolution.php';

// Offers CPT: single source of truth for service prices and durations
if ( kotlinskidev_feature_enabled( 'offers' ) ) {
    require_once get_template_directory() . '/functions/offers.php';
}

// SVG upload support and inline rendering
require_once get_template_directory() . '/functions/svg-support.php';
require_once get_template_directory() . '/functions/svg-sprite.php';

// Visible "AI-generated" disclosure label for any image/cover block using an attachment marked AI-generated in the Media Library
require_once get_template_directory() . '/functions/ai-disclosure-labels.php';

// .glb upload support for the model-viewer block
require_once get_template_directory() . '/functions/model-viewer-mime.php';

// Media Library "Icons (SVG)" type filter
require_once get_template_directory() . '/functions/icon-library.php';

// Leading-icon extension for button/link blocks
require_once get_template_directory() . '/functions/icon-extension.php';

// Hover/focus tooltip for core Social Links block anchors
require_once get_template_directory() . '/functions/social-link-tooltip.php';

// Admin settings page (must load before disable-comments so the option is registered)
require_once get_template_directory() . '/functions/settings-page.php';

// Disable comments site-wide
require_once get_template_directory() . '/functions/disable-comments.php';

// Additional theme filters
require_once get_template_directory() . '/functions/filters.php';

// Additional theme actions
require_once get_template_directory() . '/functions/actions.php';

// Article query manager for CMS control
require_once get_template_directory() . '/functions/article-query-manager.php';

// Universal noindex detection across common SEO plugins (Yoast, Rank Math, AIOSEO, SEOPress)
require_once get_template_directory() . '/functions/seo-noindex-compat.php';

// Shared post/topic card markup used by category, tag, and related-article grids
require_once get_template_directory() . '/functions/card-hover-style-vars.php';
require_once get_template_directory() . '/functions/post-card-renderer.php';
require_once get_template_directory() . '/functions/term-latest-post-cache.php';
require_once get_template_directory() . '/functions/topic-card-renderer.php';

// Blog topic management system
require_once get_template_directory() . '/functions/blog-topic-manager.php';

// Tag archive dynamic blocks (tag header, tag posts grid, related tags)
require_once get_template_directory() . '/functions/tag-archive-manager.php';

// Search page dynamic blocks (search header, search form, search results, popular content)
require_once get_template_directory() . '/functions/search-page-dynamic-blocks.php';

// Include page view tracking functionality
require_once get_template_directory() . '/functions/page-view-tracking.php';

// Load city-based service location landing pages
require_once get_template_directory() . '/functions/service-locations.php';
require_once get_template_directory() . '/functions/service-location-local-content.php';
require_once get_template_directory() . '/functions/service-location-seo.php';
require_once get_template_directory() . '/functions/service-location-ready-ids-cache.php';
require_once get_template_directory() . '/functions/service-location-add-city.php';

require_once get_template_directory() . '/functions/contact-card.php';
require_once get_template_directory() . '/functions/seo-identity.php';
require_once get_template_directory() . '/functions/seo-schema.php';

require_once get_template_directory() . '/functions/article-card.php';
require_once get_template_directory() . '/functions/project-card.php';
require_once get_template_directory() . '/functions/certificate.php';
require_once get_template_directory() . '/functions/certificate-badge-fetch.php';
require_once get_template_directory() . '/functions/canvas/scene.php';
require_once get_template_directory() . '/functions/canvas/enqueue.php';
require_once get_template_directory() . '/functions/background-effects/preset.php';
require_once get_template_directory() . '/functions/translated-text.php';
require_once get_template_directory() . '/functions/marquee.php';
require_once get_template_directory() . '/functions/block-attribute-escaping-guard.php';

function kotlinskidev_load_textdomain()
{

    load_theme_textdomain('kotlinskidev', get_template_directory() . '/languages');
}

add_action('after_setup_theme', 'kotlinskidev_load_textdomain');
