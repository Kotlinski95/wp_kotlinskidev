<?php

if (!defined('ABSPATH')) {
    exit;
}

define('KOTLINSKIDEV_TEXT_DOMAIN', 'kotlinskidev');
define('KOTLINSKIDEV_LOCALIZE_SCRIPTS_LATE_PRIORITY', 999);

function kotlinskidev_i18n_init() {
    add_action('after_setup_theme', 'kotlinskidev_load_theme_textdomain');
    add_action('wp_enqueue_scripts', 'kotlinskidev_localize_scripts', KOTLINSKIDEV_LOCALIZE_SCRIPTS_LATE_PRIORITY);
}

function kotlinskidev_load_theme_textdomain() {
    load_theme_textdomain(
        KOTLINSKIDEV_TEXT_DOMAIN,
        get_template_directory() . '/languages'
    );
}

function kotlinskidev_localize_scripts() {

    if (!is_textdomain_loaded(KOTLINSKIDEV_TEXT_DOMAIN)) {
        kotlinskidev_load_theme_textdomain();
    }

    $candidate_script_handles = [
        'wp-typescript',
        'kotlinskidev-banner-carousel',
        'kotlinskidev-main',
        'theme-scripts',
        'main-js'
    ];

    foreach ($candidate_script_handles as $handle) {
        if (wp_script_is($handle, 'enqueued') || wp_script_is($handle, 'registered')) {
            wp_localize_script($handle, 'i18n', kotlinskidev_get_all_translations());
            break;
        }
    }
}

function kotlinskidev_get_all_translations() {
    return [
        'navigation' => kotlinskidev_get_navigation_translations(),
        'forms' => kotlinskidev_get_forms_translations(),
        'general' => kotlinskidev_get_general_translations(),
        'accessibility' => kotlinskidev_get_accessibility_translations(),
        'cookieConsent' => kotlinskidev_get_cookie_consent_translations(),
        'lightbox' => kotlinskidev_get_lightbox_translations(),
        'scrollAnimations' => kotlinskidev_get_scroll_animations_translations(),
        'themeSwitcher' => kotlinskidev_get_theme_switcher_translations(),
    ];
}

function kotlinskidev_get_navigation_translations() {
    return [
        'menu' => [
            'toggle' => __('Toggle navigation menu', 'kotlinskidev'),
            'close' => __('Close menu', 'kotlinskidev'),
            'open' => __('Open menu', 'kotlinskidev'),
        ],
        'breadcrumbs' => [
            'home' => __('Home', 'kotlinskidev'),
            'you_are_here' => __('You are here:', 'kotlinskidev'),
        ],
        'pagination' => [
            'prev' => __('Previous', 'kotlinskidev'),
            'next' => __('Next', 'kotlinskidev'),
            'page' => __('Page', 'kotlinskidev'),
            'of' => __('of', 'kotlinskidev'),
        ]
    ];
}

function kotlinskidev_get_forms_translations() {
    return [
        'validation' => [
            'required' => __('This field is required.', 'kotlinskidev'),
            'email_invalid' => __('Please enter a valid email address.', 'kotlinskidev'),
            'min_length' => __('Minimum length is %d characters.', 'kotlinskidev'),
            'max_length' => __('Maximum length is %d characters.', 'kotlinskidev'),
        ],
        'messages' => [
            'sending' => __('Sending...', 'kotlinskidev'),
            'success' => __('Message sent successfully!', 'kotlinskidev'),
            'error' => __('An error occurred. Please try again.', 'kotlinskidev'),
        ],
        'buttons' => [
            'submit' => __('Submit', 'kotlinskidev'),
            'send' => __('Send', 'kotlinskidev'),
            'cancel' => __('Cancel', 'kotlinskidev'),
            'save' => __('Save', 'kotlinskidev'),
        ]
    ];
}

function kotlinskidev_get_general_translations() {
    return [
        'loading' => __('Loading...', 'kotlinskidev'),
        'error' => __('Error', 'kotlinskidev'),
        'success' => __('Success', 'kotlinskidev'),
        'warning' => __('Warning', 'kotlinskidev'),
        'info' => __('Information', 'kotlinskidev'),
        'close' => __('Close', 'kotlinskidev'),
        'read_more' => __('Read more', 'kotlinskidev'),
        'read_less' => __('Read less', 'kotlinskidev'),
        'show_more' => __('Show more', 'kotlinskidev'),
        'show_less' => __('Show less', 'kotlinskidev'),
    ];
}

function kotlinskidev_get_accessibility_translations() {
    return [
        'skip_to_content' => __('Skip to main content', 'kotlinskidev'),
        'scroll_to_top' => __('Scroll to top', 'kotlinskidev'),
        'external_link' => __('External link', 'kotlinskidev'),
        'new_window' => __('Opens in new window', 'kotlinskidev'),
        'download' => __('Download file', 'kotlinskidev'),
        'video_paused' => __('Video paused (Reduced motion mode)', 'kotlinskidev'),
        'play_anyway' => __('Play anyway', 'kotlinskidev'),
    ];
}

function kotlinskidev_get_cookie_consent_translations() {
    return [
        'message' => __('This website uses cookies to ensure you get the best experience on our website.', 'kotlinskidev'),
        'accept' => __('Accept', 'kotlinskidev'),
        'decline' => __('Decline', 'kotlinskidev'),
        'learn_more' => __('Learn more', 'kotlinskidev'),
        'settings' => __('Cookie Settings', 'kotlinskidev'),
    ];
}

function kotlinskidev_get_lightbox_translations() {
    return [
        'close' => __('Close lightbox', 'kotlinskidev'),
        'next' => __('Next image', 'kotlinskidev'),
        'prev' => __('Previous image', 'kotlinskidev'),
        'loading' => __('Loading image...', 'kotlinskidev'),
        'counter' => __('%1$d of %2$d', 'kotlinskidev'),
    ];
}

function kotlinskidev_get_scroll_animations_translations() {
    return [
        'reveal' => __('Content revealed', 'kotlinskidev'),
        'animated' => __('Animation triggered', 'kotlinskidev'),
    ];
}

function kotlinskidev_get_theme_switcher_translations() {
    return [
        'lightMode' => __('Switch between dark and light mode (currently light mode)', 'kotlinskidev'),
        'darkMode' => __('Switch between dark and light mode (currently dark mode)', 'kotlinskidev'),
    ];
}

function kotlinskidev_get_translations_group($group) {
    $function_name = 'kotlinskidev_get_' . $group . '_translations';
    if (function_exists($function_name)) {
        return $function_name();
    }
    return null;
}

function kotlinskidev_get_string($group, $key, $default = '') {
    $translations = kotlinskidev_get_translations_group($group);
    if (!$translations) {
        return $default;
    }

    $keys = explode('.', $key);
    $value = $translations;

    foreach ($keys as $k) {
        if (isset($value[$k])) {
            $value = $value[$k];
        } else {
            return $default;
        }
    }

    return $value;
}

function kotlinskidev__($group, $key, $default = '') {
    return kotlinskidev_get_string($group, $key, $default);
}

function kotlinskidev_e($group, $key, $default = '') {
    echo esc_html(kotlinskidev_get_string($group, $key, $default));
}

kotlinskidev_i18n_init();
