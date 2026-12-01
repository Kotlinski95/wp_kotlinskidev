<?php
const KOTLINSKIDEV_LOGIN_GOLD          = '#d4af37';
const KOTLINSKIDEV_LOGIN_GOLD_LIGHT    = '#e3c565';
const KOTLINSKIDEV_LOGIN_GOLD_DEEP     = '#c9a227';
const KOTLINSKIDEV_LOGIN_CANVAS        = '#191919';
const KOTLINSKIDEV_LOGIN_SURFACE       = '#212120';
const KOTLINSKIDEV_LOGIN_DIVIDER       = '#2e2e2e';
const KOTLINSKIDEV_LOGIN_TEXT          = '#f2f2f2';
const KOTLINSKIDEV_LOGIN_TEXT_MUTED    = '#b8b8b8';
const KOTLINSKIDEV_LOGIN_LOGO_ICON_BG  = '#1c1d18';

function kotlinskidev_login_is_custom_enabled(): bool
{
    return (bool) get_option('kotlinskidev_login_enable_custom', true);
}

function kotlinskidev_login_accent_color(): string
{
    $accent = (string) get_option('kotlinskidev_login_accent_color', '');

    return '' === $accent || '#8209d3' === strtolower($accent) ? KOTLINSKIDEV_LOGIN_GOLD : $accent;
}

function kotlinskidev_login_site_logo_svg(): string
{
    if ('' !== (string) get_option('kotlinskidev_login_logo_image', '') || !function_exists('kotlinskidev_load_svg_content')) {
        return '';
    }

    $logo_id = absint(get_theme_mod('custom_logo'));
    if (!$logo_id || 'image/svg+xml' !== get_post_mime_type($logo_id)) {
        return '';
    }

    $svg = kotlinskidev_load_svg_content($logo_id);
    if ('' === $svg) {
        return '';
    }

    return (string) preg_replace('/<svg(\s)/i', '<svg aria-hidden="true" focusable="false" class="kt-login-logo"$1', $svg, 1);
}

function kotlinskidev_custom_login_page_styles(): void
{
    if (!kotlinskidev_login_is_custom_enabled()) {
        return;
    }

    $bg_image = (string) get_option('kotlinskidev_login_bg_image', '');
    $bg_color = (string) get_option('kotlinskidev_login_bg_color', KOTLINSKIDEV_LOGIN_CANVAS);
    $font_url = get_template_directory_uri() . '/assets/fonts/sora/Sora-VariableFont_wght.woff2';

    $background = '' !== $bg_image
        ? 'linear-gradient(180deg, rgba(25, 25, 25, 0.55), rgba(25, 25, 25, 0.85)), url("' . esc_url($bg_image) . '") center / cover no-repeat'
        : 'radial-gradient(ellipse 60% 45% at 50% 0%, color-mix(in srgb, ' . KOTLINSKIDEV_LOGIN_GOLD . ' 22%, transparent), transparent 70%),'
            . ' radial-gradient(ellipse 50% 40% at 100% 100%, color-mix(in srgb, ' . KOTLINSKIDEV_LOGIN_GOLD_DEEP . ' 12%, transparent), transparent 70%),'
            . ' linear-gradient(160deg, #20201d 0%, ' . KOTLINSKIDEV_LOGIN_CANVAS . ' 55%, #121211 100%)';

    echo '<style type="text/css">
        @font-face {
            font-family: "Sora";
            src: url("' . esc_url($font_url) . '") format("woff2");
            font-weight: 100 800;
            font-display: swap;
        }
        body.login {
            min-height: 100vh;
            background: ' . $background . ';
            background-color: ' . esc_attr($bg_color) . ';
            background-attachment: fixed;
            color: ' . KOTLINSKIDEV_LOGIN_TEXT . ';
            font-family: "Sora", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
    </style>';
}
add_action('login_head', 'kotlinskidev_custom_login_page_styles');

function kotlinskidev_custom_login_logo(): void
{
    if (!kotlinskidev_login_is_custom_enabled()) {
        return;
    }

    if ('' !== kotlinskidev_login_site_logo_svg()) {
        echo '<style type="text/css">
            .login h1 a {
                display: flex;
                align-items: center;
                justify-content: center;
                width: auto;
                height: auto;
                margin: 0 auto 1.5rem;
                background: none;
                text-indent: 0;
                overflow: visible;
                --logo-icon-bg: ' . KOTLINSKIDEV_LOGIN_LOGO_ICON_BG . ';
                --logo-icon-mark: ' . KOTLINSKIDEV_LOGIN_GOLD . ';
                --logo-divider: ' . KOTLINSKIDEV_LOGIN_GOLD . ';
                --logo-text: ' . KOTLINSKIDEV_LOGIN_TEXT . ';
            }
            .login h1 a .kt-login-logo {
                width: 13.75rem;
                max-width: 100%;
                height: auto;
            }
        </style>';
        return;
    }

    $logo_image = get_option('kotlinskidev_login_logo_image', '') ?: kotlinskidev_login_default_logo_image();

    echo '<style type="text/css">
        .login h1 a {
            background-image: url("' . esc_url($logo_image) . '");
            background-size: contain;
            width: 100%;
            min-height: 12.5rem;
        }
    </style>';
}
add_action('login_head', 'kotlinskidev_custom_login_logo');

function kotlinskidev_custom_login_input_styles(): void
{
    if (!kotlinskidev_login_is_custom_enabled()) {
        return;
    }

    $accent = esc_attr(kotlinskidev_login_accent_color());

    echo '<style type="text/css">
        .login #login {
            width: min(22.5rem, calc(100% - 2rem));
            padding-top: 8vh;
        }
        .login form {
            margin-top: 0;
            padding: 1.75rem 1.5rem;
            background: ' . KOTLINSKIDEV_LOGIN_SURFACE . ';
            border: 0.0625rem solid color-mix(in srgb, ' . $accent . ' 28%, transparent);
            border-radius: 1rem;
            box-shadow: 0 1.5rem 3rem rgba(0, 0, 0, 0.45), inset 0 0.0625rem 0 color-mix(in srgb, ' . $accent . ' 18%, transparent);
        }
        .login label,
        .login .forgetmenot label {
            color: ' . KOTLINSKIDEV_LOGIN_TEXT_MUTED . ';
            font-size: 0.875rem;
        }
        .login input[type="text"],
        .login input[type="password"],
        .login input[type="email"] {
            padding: 0.625rem 0.75rem;
            background-color: ' . KOTLINSKIDEV_LOGIN_CANVAS . ';
            border: 0.0625rem solid ' . KOTLINSKIDEV_LOGIN_DIVIDER . ';
            border-radius: 0.5rem;
            color: ' . KOTLINSKIDEV_LOGIN_TEXT . ';
            box-shadow: none;
        }
        .login input[type="text"]:focus,
        .login input[type="password"]:focus,
        .login input[type="email"]:focus,
        .login input[type="checkbox"]:focus {
            border-color: ' . $accent . ';
            box-shadow: 0 0 0 0.1875rem color-mix(in srgb, ' . $accent . ' 30%, transparent);
            outline: none;
        }
        .login input[type="checkbox"] {
            background: ' . KOTLINSKIDEV_LOGIN_CANVAS . ';
            border-color: ' . KOTLINSKIDEV_LOGIN_DIVIDER . ';
        }
        .login input[type="checkbox"]:checked::before {
            filter: sepia(1) saturate(4) hue-rotate(5deg);
        }
        .login .button.wp-hide-pw,
        .login .button.wp-hide-pw .dashicons {
            color: ' . KOTLINSKIDEV_LOGIN_TEXT_MUTED . ';
        }
        .login .button-primary,
        .wp-core-ui .button-primary {
            min-height: 2.5rem;
            padding: 0 1.25rem;
            background: linear-gradient(135deg, ' . KOTLINSKIDEV_LOGIN_GOLD_LIGHT . ', ' . KOTLINSKIDEV_LOGIN_GOLD_DEEP . ');
            border: 0;
            border-radius: 0.5rem;
            color: ' . KOTLINSKIDEV_LOGIN_CANVAS . ';
            font-weight: 600;
            text-shadow: none;
            box-shadow: 0 0.5rem 1.25rem color-mix(in srgb, ' . $accent . ' 25%, transparent);
        }
        .login .button-primary:hover,
        .login .button-primary:focus,
        .wp-core-ui .button-primary:hover,
        .wp-core-ui .button-primary:focus {
            background: linear-gradient(135deg, #e8cf7e, ' . $accent . ');
            color: ' . KOTLINSKIDEV_LOGIN_CANVAS . ';
            box-shadow: 0 0 0 0.1875rem color-mix(in srgb, ' . $accent . ' 35%, transparent);
        }
        .login .message,
        .login .notice,
        .login #login_error,
        .login .success {
            background: ' . KOTLINSKIDEV_LOGIN_SURFACE . ';
            border-left: 0.25rem solid ' . $accent . ';
            border-radius: 0.5rem;
            color: ' . KOTLINSKIDEV_LOGIN_TEXT . ';
            box-shadow: none;
        }
        .login #login_error {
            border-left-color: #e06c5a;
        }
        .login #nav,
        .login #backtoblog {
            text-align: center;
        }
        .login #nav a,
        .login #backtoblog a,
        .login .privacy-policy-link,
        #language-switcher {
            color: ' . KOTLINSKIDEV_LOGIN_TEXT_MUTED . ';
        }
        .login #nav a:hover,
        .login #nav a:focus,
        .login #backtoblog a:hover,
        .login #backtoblog a:focus,
        .login .privacy-policy-link:hover,
        #language-switcher:hover {
            color: ' . $accent . ';
        }
        .login a:focus {
            box-shadow: 0 0 0 0.125rem ' . $accent . ';
            border-radius: 0.25rem;
        }
        .login .language-switcher select,
        .login .language-switcher .button {
            background: ' . KOTLINSKIDEV_LOGIN_SURFACE . ';
            border-color: ' . KOTLINSKIDEV_LOGIN_DIVIDER . ';
            color: ' . KOTLINSKIDEV_LOGIN_TEXT . ';
        }
    </style>';
}
add_action('login_head', 'kotlinskidev_custom_login_input_styles');

function kotlinskidev_login_header_url(): string
{
    return home_url('/');
}
add_filter('login_headerurl', 'kotlinskidev_login_header_url');

function kotlinskidev_login_header_text(string $text): string
{
    if (!kotlinskidev_login_is_custom_enabled()) {
        return $text;
    }

    $svg = kotlinskidev_login_site_logo_svg();
    if ('' === $svg) {
        return $text;
    }

    return $svg . '<span class="screen-reader-text">' . esc_html(get_bloginfo('name')) . '</span>';
}
add_filter('login_headertext', 'kotlinskidev_login_header_text');
