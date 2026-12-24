<?php

use Brain\Monkey\Functions;

require_once __DIR__ . '/../../functions/above-fold-media.php';
require_once __DIR__ . '/../../functions/deferred-block-assets.php';

beforeEach(function () {
    Functions\when('apply_filters')->alias(fn ($tag, $default) => $default);
});

it('lists the deferrable block assets, with hero-carousel defaulting above the fold', function () {
    $assets = kotlinskidev_get_deferrable_block_assets();

    expect($assets)->toHaveKeys([
        'wpe/slider',
        'kotlinskidev/gallery-lightbox',
        'kotlinskidev/banner-carousel',
        'kotlinskidev/content-tabs',
        'kotlinskidev/hero-carousel',
        'core/cover',
        'core/social-links',
    ]);
    expect($assets['kotlinskidev/hero-carousel']['default_above_fold'])->toBeTrue();
});

it('maps each block to its above-the-fold default', function () {
    $defaults = kotlinskidev_get_above_fold_defaults();

    expect($defaults)->toBe([
        'wpe/slider' => false,
        'kotlinskidev/gallery-lightbox' => false,
        'kotlinskidev/banner-carousel' => false,
        'core/cover' => false,
        'core/social-links' => false,
        'kotlinskidev/content-tabs' => false,
        'kotlinskidev/hero-carousel' => true,
    ]);
});

it('includes a block using its default when there is no per-block override', function () {
    $blocks = [['blockName' => 'kotlinskidev/hero-carousel', 'attrs' => []]];
    $defaults = ['kotlinskidev/hero-carousel' => true];

    expect(kotlinskidev_scan_blocks_for_above_fold($blocks, $defaults))->toBe(['kotlinskidev/hero-carousel']);
});

it('excludes a block whose default is true when explicitly overridden to false', function () {
    $blocks = [['blockName' => 'kotlinskidev/hero-carousel', 'attrs' => ['kotlinskidevAboveFold' => false]]];
    $defaults = ['kotlinskidev/hero-carousel' => true];

    expect(kotlinskidev_scan_blocks_for_above_fold($blocks, $defaults))->toBe([]);
});

it('includes a block whose default is false when explicitly overridden to true', function () {
    $blocks = [['blockName' => 'wpe/slider', 'attrs' => ['kotlinskidevAboveFold' => true]]];
    $defaults = ['wpe/slider' => false];

    expect(kotlinskidev_scan_blocks_for_above_fold($blocks, $defaults))->toBe(['wpe/slider']);
});

it('ignores blocks that are not in the deferrable defaults map', function () {
    $blocks = [['blockName' => 'core/paragraph', 'attrs' => ['kotlinskidevAboveFold' => true]]];

    expect(kotlinskidev_scan_blocks_for_above_fold($blocks, ['wpe/slider' => false]))->toBe([]);
});

it('recurses into inner blocks to find above-fold matches', function () {
    $blocks = [
        [
            'blockName' => 'core/group',
            'attrs' => [],
            'innerBlocks' => [
                ['blockName' => 'kotlinskidev/hero-carousel', 'attrs' => []],
            ],
        ],
    ];
    $defaults = ['kotlinskidev/hero-carousel' => true];

    expect(kotlinskidev_scan_blocks_for_above_fold($blocks, $defaults))->toBe(['kotlinskidev/hero-carousel']);
});

it('deduplicates repeated matching block names', function () {
    $blocks = [
        ['blockName' => 'kotlinskidev/hero-carousel', 'attrs' => []],
        ['blockName' => 'kotlinskidev/hero-carousel', 'attrs' => []],
    ];
    $defaults = ['kotlinskidev/hero-carousel' => true];

    expect(array_values(kotlinskidev_scan_blocks_for_above_fold($blocks, $defaults)))
        ->toBe(['kotlinskidev/hero-carousel']);
});

it('returns no above-fold blocks outside of a singular view', function () {
    Functions\when('is_singular')->justReturn(false);

    expect(kotlinskidev_get_above_fold_block_names())->toBe([]);
});

it('defers the style handles of every block not marked above the fold', function () {
    $handles = kotlinskidev_get_deferred_block_style_handles();

    expect($handles)->toContain('wpe-slider-style');
    expect($handles)->toContain('kotlinskidev-gallery-lightbox-view-style');
    expect($handles)->toContain('kotlinskidev-banner-carousel-style');
    expect($handles)->toContain('kotlinskidev-content-tabs-style');
    expect($handles)->toContain('kotlinskidev-hero-carousel-style');
});

it('localizes deferrable defaults merged with the media block defaults', function () {
    $localized = null;
    Functions\when('wp_localize_script')->alias(function ($handle, $name, $data) use (&$localized) {
        $localized = [$handle, $name, $data];
        return true;
    });

    kotlinskidev_localize_deferrable_blocks();

    expect($localized[1])->toBe('kotlinskidevDeferrableBlocks');
    expect($localized[2]['blocks'])->toMatchArray([
        'wpe/slider' => false,
        'kotlinskidev/hero-carousel' => true,
        'core/image' => false,
        'core/cover' => false,
        'core/video' => false,
        'kotlinskidev/device-frame' => false,
    ]);
});

it('finds above-fold blocks placed in the block template when the post body has none', function () {
    Functions\when('parse_blocks')->alias(fn (string $content) => '' === $content ? [] : [
        ['blockName' => 'core/group', 'attrs' => [], 'innerBlocks' => [
            ['blockName' => 'kotlinskidev/hero-carousel', 'attrs' => [], 'innerBlocks' => []],
        ]],
    ]);

    expect(kotlinskidev_collect_above_fold_blocks('', '<!-- wp:group -->'))
        ->toContain('kotlinskidev/hero-carousel')
        ->toContain('core/cover');
});

it('finds no above-fold blocks when neither the post nor the template has any', function () {
    Functions\when('parse_blocks')->justReturn([]);

    expect(kotlinskidev_collect_above_fold_blocks('', ''))->toBe([]);
});

it('reads the resolved block template content, or an empty string when none is set', function () {
    $GLOBALS['_wp_current_template_content'] = '<!-- wp:cover /-->';
    expect(kotlinskidev_get_current_template_content())->toBe('<!-- wp:cover /-->');

    unset($GLOBALS['_wp_current_template_content']);
    expect(kotlinskidev_get_current_template_content())->toBe('');
});
