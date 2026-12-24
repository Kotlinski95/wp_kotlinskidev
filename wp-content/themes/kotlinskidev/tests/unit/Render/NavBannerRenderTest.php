<?php

use Brain\Monkey\Functions;

require_once __DIR__ . '/../../../functions/image-dimensions.php';

function kotlinskidev_nav_banner_render(array $attributes): string
{
    return kotlinskidev_render_block_file(
        __DIR__ . '/../../../src/blocks/nav-banner/render.php',
        $attributes
    );
}

beforeEach(function () {
    Functions\when('get_block_wrapper_attributes')->justReturn('class="kt-nav-banner"');
    Functions\when('esc_url')->alias(fn ($t) => $t);
    Functions\when('esc_attr')->alias(fn ($t) => $t);
    Functions\when('esc_html')->alias(fn ($t) => $t);
    Functions\when('wp_kses_post')->alias(fn ($t) => $t);
    Functions\when('wp_strip_all_tags')->alias(fn ($t) => strip_tags((string) $t));
    Functions\when('attachment_url_to_postid')->justReturn(0);
    Functions\when('wp_parse_url')->alias('parse_url');
    Functions\when('wp_get_upload_dir')->justReturn(['baseurl' => 'https://none.test', 'basedir' => '/nonexistent']);
});

it('renders no media figure when there is no media url', function () {
    $html = kotlinskidev_nav_banner_render([]);

    expect($html)->not->toContain('kt-nav-banner__media');
});

it('renders the media figure with a bare image when there is no link url', function () {
    $html = kotlinskidev_nav_banner_render(['mediaUrl' => 'banner.jpg']);

    expect($html)->toContain('<figure class="kt-nav-banner__media">');
    expect($html)->not->toMatch('/<img src=/');
    expect($html)->toContain('<img data-src="banner.jpg"');
    expect($html)->not->toContain('kt-nav-banner__media-link');
});

it('wraps the media image in a link when a link url is set', function () {
    $html = kotlinskidev_nav_banner_render(['mediaUrl' => 'banner.jpg', 'linkUrl' => 'https://example.test']);

    expect($html)->toContain('<a class="kt-nav-banner__media-link" href="https://example.test">');
});

it('renders the heading and description when set', function () {
    $html = kotlinskidev_nav_banner_render(['heading' => 'My Heading', 'description' => 'My description']);

    expect($html)->toContain('<h3 class="kt-nav-banner__heading">My Heading</h3>');
    expect($html)->toContain('<p class="kt-nav-banner__desc">My description</p>');
});

it('omits the heading and description when empty', function () {
    $html = kotlinskidev_nav_banner_render([]);

    expect($html)->not->toContain('kt-nav-banner__heading');
    expect($html)->not->toContain('kt-nav-banner__desc');
});

it('renders the call-to-action link only when both a url and a label are set', function () {
    $html = kotlinskidev_nav_banner_render(['linkUrl' => 'https://example.test', 'linkLabel' => 'Learn more']);

    expect($html)->toContain('<a class="kt-nav-banner__link" href="https://example.test">');
    expect($html)->toContain('Learn more');
});

it('omits the call-to-action link when only the url is set without a label', function () {
    $html = kotlinskidev_nav_banner_render(['linkUrl' => 'https://example.test']);

    expect($html)->not->toContain('kt-nav-banner__link');
});

it('passes a custom hover padding through to get_block_wrapper_attributes', function () {
    $captured = null;
    Functions\when('get_block_wrapper_attributes')->alias(function ($extra) use (&$captured) {
        $captured = $extra;
        return 'class="kt-nav-banner"';
    });

    kotlinskidev_nav_banner_render(['hoverPadding' => '2rem']);

    expect($captured['style'] ?? null)->toBe('--kt-nav-banner-hover-pad: 2rem;');
});

it('omits the style attribute when no hover padding is set', function () {
    $captured = null;
    Functions\when('get_block_wrapper_attributes')->alias(function ($extra) use (&$captured) {
        $captured = $extra;
        return 'class="kt-nav-banner"';
    });

    kotlinskidev_nav_banner_render([]);

    expect($captured)->not->toHaveKey('style');
});

function kotlinskidev_nav_banner_stub_cover(string $url, int $post_id, int $thumb_id, string $large, string $alt = ''): void
{
    Functions\when('home_url')->alias(fn ($p = '') => 'https://site.test' . $p);
    Functions\when('url_to_postid')->alias(fn ($u) => $u === $url || 'https://site.test' . $url === $u ? $post_id : 0);
    Functions\when('get_post_thumbnail_id')->justReturn($thumb_id);
    Functions\when('wp_get_attachment_image_src')->alias(fn ($id, $size) => 'large' === $size ? [$large, 1024, 683, true] : ['full.jpg', 2000, 1334, false]);
    Functions\when('get_post_meta')->justReturn($alt);
    Functions\when('pll_get_post')->alias(fn ($id) => $id);
}

it('keeps the stored media url when followLinkedCover is false', function () {
    $html = kotlinskidev_nav_banner_render(['mediaUrl' => 'stored.jpg', 'linkUrl' => '/off/', 'followLinkedCover' => false]);

    expect($html)->toContain('<img data-src="stored.jpg"');
});

it('uses the linked page featured image and its alt when followLinkedCover is true', function () {
    kotlinskidev_nav_banner_stub_cover('/page-a/', 5, 9, 'cover-large.jpg', 'Cover alt');

    $html = kotlinskidev_nav_banner_render(['mediaUrl' => 'stored.jpg', 'linkUrl' => '/page-a/', 'followLinkedCover' => true]);

    expect($html)->toContain('<img data-src="cover-large.jpg" alt="Cover alt" width="1024" height="683" loading="lazy">');
    expect($html)->not->toContain('stored.jpg');
});

it('prefers the block alt text over the cover alt', function () {
    kotlinskidev_nav_banner_stub_cover('/page-b/', 6, 10, 'cover-b.jpg', 'Cover alt');

    $html = kotlinskidev_nav_banner_render(['linkUrl' => '/page-b/', 'altText' => 'Own alt', 'followLinkedCover' => true]);

    expect($html)->toContain('data-src="cover-b.jpg" alt="Own alt"');
});

it('falls back to the stored media when the linked page has no thumbnail', function () {
    kotlinskidev_nav_banner_stub_cover('/page-c/', 7, 0, 'x.jpg');

    $html = kotlinskidev_nav_banner_render(['mediaUrl' => 'stored.jpg', 'linkUrl' => '/page-c/', 'followLinkedCover' => true]);

    expect($html)->toContain('<img data-src="stored.jpg"');
});

it('falls back to the stored media when the link does not resolve to a post', function () {
    kotlinskidev_nav_banner_stub_cover('/page-d/', 0, 11, 'x.jpg');

    $html = kotlinskidev_nav_banner_render(['mediaUrl' => 'stored.jpg', 'linkUrl' => '/nowhere/', 'followLinkedCover' => true]);

    expect($html)->toContain('<img data-src="stored.jpg"');
});

it('escapes the linked cover url and alt', function () {
    kotlinskidev_nav_banner_stub_cover('/page-e/', 8, 12, 'c.jpg?a=1&b=2', 'A "quoted" alt');
    $escUrl = null;
    Functions\when('esc_url')->alias(function ($t) use (&$escUrl) {
        $escUrl = $t;
        return $t;
    });
    Functions\when('esc_attr')->alias(fn ($t) => htmlspecialchars($t, ENT_QUOTES));

    $html = kotlinskidev_nav_banner_render(['linkUrl' => '/page-e/', 'followLinkedCover' => true]);

    expect($html)->toContain('alt="A &quot;quoted&quot; alt"');
});

it('prints width and height from the attachment matching the url', function () {
    Functions\when('attachment_url_to_postid')->justReturn(4);
    Functions\when('wp_parse_url')->alias('parse_url');
    Functions\when('wp_get_attachment_metadata')->justReturn([
        'width' => 2000, 'height' => 1334,
        'sizes' => ['large' => ['file' => 'pic-1024x683.webp', 'width' => 1024, 'height' => 683]],
    ]);

    $html = kotlinskidev_nav_banner_render(['mediaUrl' => 'https://x.test/up/pic-1024x683.webp']);

    expect($html)->toContain('alt="" width="1024" height="683" loading="lazy">');
});

it('omits width and height when the attachment is unknown', function () {
    Functions\when('attachment_url_to_postid')->justReturn(0);

    $html = kotlinskidev_nav_banner_render(['mediaUrl' => 'https://x.test/unknown.webp']);

    expect($html)->not->toContain('width=');
});

it('prints the linked cover size dimensions', function () {
    kotlinskidev_nav_banner_stub_cover('/page-f/', 9, 13, 'c-1024x683.webp');

    $html = kotlinskidev_nav_banner_render(['linkUrl' => '/page-f/', 'followLinkedCover' => true]);

    expect($html)->toContain('width="1024" height="683"');
});

it('names a linked banner image after the link label when it has no alt text', function () {
    $html = kotlinskidev_nav_banner_render(['mediaUrl' => 'banner.jpg', 'linkUrl' => '/uslugi/', 'linkLabel' => 'Zobacz usługi', 'heading' => 'Usługi']);

    expect($html)->toContain('<img data-src="banner.jpg" alt="Zobacz usługi"');
});

it('falls back to the plain heading text when a linked banner has no alt text or link label', function () {
    $html = kotlinskidev_nav_banner_render(['mediaUrl' => 'banner.jpg', 'linkUrl' => '/uslugi/', 'heading' => '<strong>Usługi</strong> web']);

    expect($html)->toContain('alt="Usługi web"');
});

it('keeps an empty alt on an unlinked decorative banner image', function () {
    $html = kotlinskidev_nav_banner_render(['mediaUrl' => 'banner.jpg', 'heading' => 'Usługi']);

    expect($html)->toContain('alt=""');
});
