<?php

use Brain\Monkey\Functions;

require_once __DIR__ . '/../../functions/page-view-tracking.php';

beforeEach(function () {
    Functions\when('sanitize_text_field')->alias(fn ($t) => $t);
    Functions\when('wp_unslash')->alias(fn ($t) => $t);
    Functions\when('esc_attr')->alias(fn ($t) => $t);
});

it('returns 0 page views when no meta is stored', function () {
    Functions\when('get_post_meta')->justReturn('');

    expect(kotlinskidev_get_page_views(5))->toBe(0);
});

it('returns the stored view count as an integer', function () {
    Functions\when('get_post_meta')->justReturn('42');

    expect(kotlinskidev_get_page_views(5))->toBe(42);
});

it('outputs a formatted number for the page_views column when there are views', function () {
    Functions\when('get_post_meta')->justReturn('1234');

    ob_start();
    kotlinskidev_show_views_column('page_views', 5);
    $output = ob_get_clean();

    expect($output)->toBe('1,234');
});

it('outputs an em dash for the page_views column when there are no views', function () {
    Functions\when('get_post_meta')->justReturn('');

    ob_start();
    kotlinskidev_show_views_column('page_views', 5);
    $output = ob_get_clean();

    expect($output)->toBe('—');
});

it('outputs nothing for a column it does not handle', function () {
    ob_start();
    kotlinskidev_show_views_column('author', 5);
    $output = ob_get_clean();

    expect($output)->toBe('');
});

it('does nothing to the query orderby outside of the admin', function () {
    Functions\when('is_admin')->justReturn(false);

    $query = new class {
        public array $set = [];
        public function get($key)
        {
            return '_kotlinskidev_page_views';
        }
        public function set($key, $value)
        {
            $this->set[$key] = $value;
        }
    };

    kotlinskidev_views_column_orderby($query);

    expect($query->set)->toBe([]);
});

it('leaves an unrelated orderby untouched in the admin', function () {
    Functions\when('is_admin')->justReturn(true);

    $query = new class {
        public array $set = [];
        public function get($key)
        {
            return 'date';
        }
        public function set($key, $value)
        {
            $this->set[$key] = $value;
        }
    };

    kotlinskidev_views_column_orderby($query);

    expect($query->set)->toBe([]);
});

it('rewires the page-views orderby to a numeric meta sort in the admin', function () {
    Functions\when('is_admin')->justReturn(true);

    $query = new class {
        public array $set = [];
        public function get($key)
        {
            return '_kotlinskidev_page_views';
        }
        public function set($key, $value)
        {
            $this->set[$key] = $value;
        }
    };

    kotlinskidev_views_column_orderby($query);

    expect($query->set)->toBe([
        'meta_key' => '_kotlinskidev_page_views',
        'orderby' => 'meta_value_num',
    ]);
});

describe('beacon page view recording', function () {
    beforeEach(function () {
        Functions\when('wp_salt')->justReturn('salt');
        Functions\when('current_time')->justReturn('2026-12-11 10:00:00');
        $_SERVER['REMOTE_ADDR'] = '203.0.113.7';
        $_SERVER['HTTP_USER_AGENT'] = 'TestAgent/1.0';
    });

    afterEach(function () {
        unset($_SERVER['REMOTE_ADDR'], $_SERVER['HTTP_USER_AGENT']);
    });

    it('counts a published viewable post once and stores the throttle marker', function () {
        $stored = [];
        Functions\when('get_post')->justReturn((object) ['post_status' => 'publish', 'post_type' => 'page']);
        Functions\when('is_post_type_viewable')->justReturn(true);
        Functions\when('get_transient')->justReturn(false);
        Functions\when('set_transient')->alias(function ($key, $value, $ttl) use (&$stored) {
            $stored['transient'] = [$key, $ttl];
            return true;
        });
        Functions\when('get_post_meta')->justReturn('4');
        Functions\when('update_post_meta')->alias(function ($id, $key, $value) use (&$stored) {
            $stored[$key] = $value;
            return true;
        });

        expect(kotlinskidev_record_page_view(12))->toBeTrue();
        expect($stored['_kotlinskidev_page_views'])->toBe(5);
        expect($stored['_kotlinskidev_last_viewed'])->toBe('2026-12-11 10:00:00');
        expect($stored['transient'][1])->toBe(KOTLINSKIDEV_PAGE_VIEW_THROTTLE_SECONDS);
    });

    it('does not count the same visitor and post again inside the throttle window', function () {
        Functions\when('get_post')->justReturn((object) ['post_status' => 'publish', 'post_type' => 'page']);
        Functions\when('is_post_type_viewable')->justReturn(true);
        Functions\when('get_transient')->justReturn(1);
        Functions\expect('update_post_meta')->never();

        expect(kotlinskidev_record_page_view(12))->toBeFalse();
    });

    it('ignores posts that do not exist, are not published or are not public', function () {
        Functions\expect('update_post_meta')->never();

        Functions\when('get_post')->justReturn(null);
        expect(kotlinskidev_record_page_view(99))->toBeFalse();

        Functions\when('get_post')->justReturn((object) ['post_status' => 'draft', 'post_type' => 'page']);
        Functions\when('is_post_type_viewable')->justReturn(true);
        expect(kotlinskidev_record_page_view(12))->toBeFalse();

        Functions\when('get_post')->justReturn((object) ['post_status' => 'publish', 'post_type' => 'wp_block']);
        Functions\when('is_post_type_viewable')->justReturn(false);
        expect(kotlinskidev_record_page_view(13))->toBeFalse();

        expect(kotlinskidev_record_page_view(0))->toBeFalse();
    });

    it('keys the throttle by post, address and agent without exposing them', function () {
        $first = kotlinskidev_page_view_throttle_key(12);
        $_SERVER['HTTP_USER_AGENT'] = 'Other/2.0';

        expect($first)->toStartWith('kotlinskidev_pv_');
        expect($first)->not->toContain('203.0.113.7');
        expect(kotlinskidev_page_view_throttle_key(12))->not->toBe($first);
        expect(kotlinskidev_page_view_throttle_key(13))->not->toBe($first);
    });

    it('registers a public POST route under the theme namespace', function () {
        $captured = [];
        Functions\when('register_rest_route')->alias(function ($namespace, $route, $args) use (&$captured) {
            $captured = [$namespace, $route, $args];
        });

        kotlinskidev_register_page_view_route();

        expect($captured[0])->toBe(KOTLINSKIDEV_REST_NAMESPACE);
        expect($captured[1])->toBe(KOTLINSKIDEV_REST_ROUTE_PAGE_VIEW);
        expect($captured[2]['methods'])->toBe('POST');
        expect($captured[2]['permission_callback'])->toBe('__return_true');
        expect($captured[2]['args']['post_id']['required'])->toBeTrue();
    });
});
