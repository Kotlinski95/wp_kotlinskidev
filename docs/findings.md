KotlinskiDev - Website Improvements & Bugfix Backlog

1. Bugs & Functional Issues

1.1 Homepage Articles - Image Lightbox / Zoom

Page: Homepage → Articles section

Issue: Image lightbox zoom does not behave correctly. The image is zoomed only within its original container dimensions, creating empty space/gaps instead of expanding properly.

Observation: The image zoom works correctly in the footer.

Tasks:

Investigate the difference between the homepage Articles lightbox and footer image implementation.

Identify container constraints, overflow rules, positioning, scaling, or event-handling issues.

Fix the lightbox so the image can zoom properly without being constrained by its original container.

Ensure proper positioning, responsive behavior, and closing interactions.

Acceptance criteria:

Zoom works correctly in the Articles section.

The image is not clipped by its original container.

No unexpected gaps or layout artifacts appear.

Existing footer lightbox functionality remains unaffected.

1.2 Video Playback - Unexpected Play Button After Navigation

Issue: After navigating between pages, a video sometimes displays its final banner/frame and stops working, showing only a Play button even when video controls are disabled.

Reproduction: Observed after navigating between pages. Verify whether the issue still occurs after deployment.

Tasks:

Reproduce the issue on the deployed website.

Investigate video lifecycle, autoplay behavior, navigation transitions, browser playback restrictions, and video initialization.

Check whether videos are properly reinitialized after client-side navigation.

Investigate why the Play button appears when native video controls are disabled.

Acceptance criteria:

Videos initialize and play correctly after navigation.

No unexpected Play button appears.

Video controls behave according to the intended design.

Playback works consistently across supported browsers and mobile devices.

1.3 Accessibility Settings - Delayed Application

Issue: Accessibility settings are applied too late, causing visible style/layout changes or a flash of incorrect styling.

Tasks:

Investigate accessibility settings initialization and script execution timing.

Ensure saved accessibility preferences are applied as early as possible during page rendering.

Consider moving critical preference initialization to an early inline script or another render-blocking mechanism.

Scripts and accessibility UI may remain deferred, but the actual saved styling preferences must be applied before the page becomes visibly rendered.

Avoid unnecessary layout shifts or flashing when accessibility settings are enabled.

Acceptance criteria:

Saved accessibility preferences are applied before the user sees the page.

No visible style jump occurs during page load.

Deferred scripts and non-critical UI functionality remain optimized.

2. Performance & Optimization

2.1 GTmetrix Performance Regression

Issue: Website performance scores have regressed significantly. Previous results reached approximately 99%.

Tasks:

Perform a complete GTmetrix performance analysis.

Compare current results against previous high-performing results, if available.

Investigate regressions in:

Largest Contentful Paint (LCP)

First Contentful Paint (FCP)

Total Blocking Time (TBT)

Cumulative Layout Shift (CLS)

Speed Index

Analyze waterfall charts, network requests, render-blocking resources, JavaScript execution, CSS loading, images, fonts, and caching.

Identify changes responsible for the regression.

Implement targeted optimizations without breaking website functionality.

Acceptance criteria:

Root causes of the performance regression are identified and documented.

Performance is improved based on measurable metrics.

Previously optimized functionality is preserved.

A before/after comparison is provided.

2.2 Image Loading & Cache Warmup

Issue: Images load noticeably slower than before and appear to reload on every visit. Previously, image loading felt nearly instantaneous.

Tasks:

Investigate Cloudflare, WordPress caching, browser caching, image optimization, and cache headers.

Verify whether the nightly cache warmup/preloading script is running successfully.

Check cron/scheduled tasks, sitemap-based preloading, logs, and cache expiration behavior.

Investigate why images appear to be repeatedly fetched instead of served from cache.

Verify cache HIT/MISS behavior and CDN image delivery.

Check whether recent deployments, cache configuration changes, or optimization plugins caused the regression.

Acceptance criteria:

Cache warmup process is verified and operational.

Images load efficiently on repeat visits.

CDN/browser caching works as expected.

No unnecessary cache invalidation or repeated image downloads occur.

2.3 Homepage Canvas - Visual Enhancement

Issue: Homepage Canvas/3D visual currently lacks sufficient detail and polish.

Tasks:

Improve the visual quality and level of detail.

Make the visual more elegant, refined, modern, and premium.

Improve lighting, materials, composition, depth, details, and animations where appropriate.

Maintain performance and avoid unnecessary rendering overhead.

Preserve responsive behavior and fallback functionality.

Acceptance criteria:

The visual feels more detailed and polished.

Design aligns with the KotlinskiDev brand.

Performance remains acceptable across desktop and mobile devices.

Existing fallback behavior remains functional.

3. Design & Content Improvements

3.1 Personal Images / Portraits

Issue: Current personal images look too artificial and AI-generated.

Tasks:

Rework personal images using a dark background.

Aim for an elegant, professional, natural-looking appearance.

Avoid excessive AI-generated effects, artificial textures, or unrealistic facial details.

Maintain consistent lighting, composition, and visual style across the website.

Acceptance criteria:

Images look professional, realistic, and natural.

Dark backgrounds are consistent with the website's visual identity.

Images integrate naturally with existing layouts.

3.2 Typography - Remove AI-Style Em Dashes

Issue: Long AI-style em dashes (—) appear in website content and make copy look AI-generated.

Example: https://kotlinskidev.com/uslugi/wydajnosc-stron-internetowych/

Tasks:

Review website content for unnecessary em dashes.

Replace them with natural punctuation, commas, periods, colons, or rewritten sentences.

Preserve grammar, meaning, readability, and SEO value.

Avoid indiscriminate replacements where the punctuation is genuinely appropriate.

Acceptance criteria:

Website copy reads naturally and professionally.

Unnecessary em dashes are removed.

No grammatical or formatting issues are introduced.

3.3 Login Page & Theme Cover Page Redesign

Issue: Login page and theme cover page need to be updated to match the latest website designs.

Tasks:

Review the latest design system and existing website components.

Update the login page UI to match the new branding and visual direction.

Update the theme cover/preview page accordingly.

Maintain usability, responsive layouts, accessibility, and WordPress compatibility.

Acceptance criteria:

Both pages align with the latest KotlinskiDev design.

Responsive behavior is preserved.

No existing authentication or theme functionality is broken.

3.4 PWA Logo Update

Issue: PWA application logo/icon is outdated.

Tasks:

Replace the existing PWA logo with the latest KotlinskiDev branding.

Review all relevant icon sizes and formats.

Update manifest references, favicon references, and platform-specific icons where applicable.

Verify installation and display behavior on supported devices.

Acceptance criteria:

The new logo appears correctly when installing the website as a PWA.

No outdated icons remain in relevant manifest or metadata files.

4. Analytics & Testing

4.1 Analytics Tracking - Exclude Website Owner

Issue: Unclear whether website owner traffic is excluded from analytics or whether analytics tracking is functioning correctly.

Tasks:

Verify analytics integration and data collection.

Determine whether the website owner’s visits are currently tracked.

Review exclusion mechanisms, including cookies, IP-based exclusion, debug mode, or other configured methods.

Confirm whether analytics events are firing correctly on relevant pages.

Verify consent-related tracking behavior.

Acceptance criteria:

Analytics tracking is confirmed to be operational.

Website owner traffic exclusion behavior is documented and verified.

Tracking respects applicable consent and privacy settings.

No unnecessary tracking duplication occurs.

4.2 Virtual Users Testing

Task: Perform virtual user/load testing against the website.

Scope:

Test concurrent users and traffic scenarios.

Evaluate response times under load.

Identify bottlenecks in WordPress, PHP, database, caching, CDN, or server resources.

Test important user journeys and page types.

Monitor CPU, memory, server response time, and error rates.

Acceptance criteria:

Testing scenarios and results are documented.

Bottlenecks are identified.

Any critical issues discovered are reported with actionable recommendations.

5. Security

5.1 Security Assessment / Penetration Testing

Task: Perform a security assessment of the KotlinskiDev website and infrastructure.

Scope:

WordPress security configuration.

Authentication and login protection.

Authorization and access control.

Plugin and theme vulnerabilities.

HTTP security headers and CSP.

API endpoints and exposed services.

Input validation and sanitization.

SQL injection, XSS, CSRF, SSRF, and other relevant vulnerability classes.

Server, SSH, Cloudflare, and deployment configuration.

Secrets exposure and sensitive files.

Dependency and supply-chain security.

Approach:

Use authorized, non-destructive testing against owned infrastructure.

Start with passive reconnaissance and configuration review.

Perform controlled vulnerability testing.

Avoid production-impacting tests unless explicitly approved.

Prioritize findings by severity and practical risk.

Acceptance criteria:

Findings are documented with severity, affected components, evidence, and remediation recommendations.

Critical/high-risk vulnerabilities are addressed.

A remediation plan is provided for remaining findings.

Security improvements do not break website functionality.

6. Deployment & Regression Verification

6.1 Post-Deployment Verification

Perform a focused regression check after deployment covering the issues above.

Verify image loading and cache behavior.

Verify nightly cache warmup.

Test homepage Articles lightbox zoom.

Test video playback after client-side navigation.

Verify accessibility settings are applied immediately.

Verify PWA icons.

Test analytics and owner-traffic exclusion.

Review GTmetrix results.

Test homepage Canvas visual and fallback behavior.

Verify redesigned login and theme cover pages.

Check responsive behavior on desktop, tablet, and mobile.

Review console errors, failed network requests, and server logs.

Final Deliverable

Provide a summary of completed tasks including:

Changes implemented.

Files/components modified.

Root causes identified.

Performance measurements before and after.

Security findings and remediation status.

Outstanding issues.

Recommended follow-up tasks.