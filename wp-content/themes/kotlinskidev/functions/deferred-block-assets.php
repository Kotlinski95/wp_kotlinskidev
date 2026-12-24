<?php
function kotlinskidev_get_deferrable_block_assets(): array
{
    return apply_filters('kotlinskidev_deferrable_block_assets', array(
        'wpe/slider' => array(
            'style' => array('wpe-slider-style'),
        ),
        'kotlinskidev/gallery-lightbox' => array(
            'style' => array('kotlinskidev-gallery-lightbox-view-style'),
        ),
        'kotlinskidev/banner-carousel' => array(
            'style' => array(
                'kotlinskidev-banner-carousel-style',
                'kotlinskidev-style-banner-carousel-style',
            ),
        ),
        'core/cover' => array(
            'style' => array('wp-block-cover'),
        ),
        'core/social-links' => array(
            'style' => array('wp-block-social-links'),
        ),
        'kotlinskidev/content-tabs' => array(
            'style' => array('kotlinskidev-content-tabs-style'),
        ),
        'kotlinskidev/hero-carousel' => array(
            'style' => array(
                'kotlinskidev-hero-carousel-style',
                'kotlinskidev-hero-carousel-view-style',
            ),
            'default_above_fold' => true,
        ),
    ));
}

function kotlinskidev_get_above_fold_defaults(): array
{
    $defaults = array();

    foreach (kotlinskidev_get_deferrable_block_assets() as $block_name => $assets) {
        $defaults[$block_name] = !empty($assets['default_above_fold']);
    }

    return $defaults;
}

function kotlinskidev_scan_blocks_for_above_fold(array $blocks, array $defaults): array
{
    $found = array();

    foreach ($blocks as $block) {
        $block_name = $block['blockName'] ?? '';

        if ('' !== $block_name && array_key_exists($block_name, $defaults)) {
            $attrs = $block['attrs'] ?? array();
            $is_above_fold = array_key_exists('kotlinskidevAboveFold', $attrs)
                ? (bool) $attrs['kotlinskidevAboveFold']
                : $defaults[$block_name];

            if ($is_above_fold) {
                $found[] = $block_name;
            }
        }

        if (!empty($block['innerBlocks'])) {
            $found = array_merge($found, kotlinskidev_scan_blocks_for_above_fold($block['innerBlocks'], $defaults));
        }
    }

    return array_unique($found);
}

function kotlinskidev_get_current_template_content(): string
{
    global $_wp_current_template_content;

    return is_string($_wp_current_template_content) ? $_wp_current_template_content : '';
}

function kotlinskidev_collect_above_fold_blocks(string $post_content, string $template_content): array
{
    $found = kotlinskidev_scan_blocks_for_above_fold(
        array_merge(parse_blocks($post_content), parse_blocks($template_content)),
        kotlinskidev_get_above_fold_defaults()
    );
    if (in_array('kotlinskidev/hero-carousel', $found, true)) {
        $found[] = 'core/cover';
    }

    return array_values(array_unique($found));
}

function kotlinskidev_get_above_fold_block_names(): array
{
    static $cached = null;

    if (null !== $cached) {
        return $cached;
    }

    if (!is_singular()) {
        $cached = array();
        return $cached;
    }

    $post = get_queried_object();
    $template_content = kotlinskidev_get_current_template_content();
    if (!$post instanceof WP_Post || ('' === (string) $post->post_content && '' === $template_content)) {
        $cached = array();
        return $cached;
    }

    $transient_key = 'kotlinskidev_above_fold_' . $post->ID . '_' . strtotime($post->post_modified_gmt) . '_' . substr(md5($template_content), 0, 8);
    $found = get_transient($transient_key);

    if (false === $found) {
        $found = kotlinskidev_collect_above_fold_blocks((string) $post->post_content, $template_content);
        set_transient($transient_key, $found, WEEK_IN_SECONDS);
    }

    $cached = $found;
    return $cached;
}

function kotlinskidev_get_deferred_block_style_handles(): array
{
    static $cached = null;

    if (null !== $cached) {
        return $cached;
    }

    $above_fold_blocks = kotlinskidev_get_above_fold_block_names();
    $handles = array();

    foreach (kotlinskidev_get_deferrable_block_assets() as $block_name => $assets) {
        if (in_array($block_name, $above_fold_blocks, true)) {
            continue;
        }

        if (!empty($assets['style'])) {
            $handles = array_merge($handles, (array) $assets['style']);
        }
    }

    $cached = $handles;
    return $cached;
}

function kotlinskidev_localize_deferrable_blocks(): void
{
    wp_localize_script('kotlinskidev-editor-only', 'kotlinskidevDeferrableBlocks', array(
        'blocks' => array_merge(kotlinskidev_get_above_fold_defaults(), kotlinskidev_get_above_fold_media_blocks()),
    ));
}
add_action('enqueue_block_editor_assets', 'kotlinskidev_localize_deferrable_blocks', 20);
