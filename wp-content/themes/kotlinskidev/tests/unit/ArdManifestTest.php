<?php

use Brain\Monkey\Functions;

require_once __DIR__ . '/../../functions/ard-manifest.php';

if (! class_exists('WP')) {
    class WP
    {
        public string $request = '';
    }
}

beforeEach(function () {
    Functions\when('home_url')->alias(static fn ($path = '') => 'https://kotlinskidev.com' . $path);
    Functions\when('wp_parse_url')->alias(static fn ($url, $component = -1) => parse_url($url, $component));
    Functions\when('get_bloginfo')->justReturn('Kotlinskidev');
});

it('builds entries that satisfy the ARD schema rules Lighthouse checks', function () {
    $entries = kotlinskidev_ard_manifest()['entries'];

    expect($entries)->not->toBeEmpty();
    foreach ($entries as $entry) {
        expect($entry['identifier'])->toMatch('/^urn:air:[a-zA-Z0-9.-]+(:[a-zA-Z0-9._-]+)+$/');
        expect($entry['displayName'])->not->toBe('');
        expect($entry['type'])->toMatch('#^[a-z]+/[a-z0-9.+-]+$#');
        expect($entry['url'])->toStartWith('https://kotlinskidev.com/');
        expect(count($entry['representativeQueries']))->toBeGreaterThanOrEqual(2)->toBeLessThanOrEqual(5);
    }
});

it('ignores requests for other paths', function () {
    Functions\expect('wp_send_json')->never();
    $wp = new WP();
    $wp->request = 'about';
    kotlinskidev_serve_ard_manifest($wp);
});
