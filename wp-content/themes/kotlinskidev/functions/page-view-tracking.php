<?php

require_once __DIR__ . '/rest-routes.php';

const KOTLINSKIDEV_PAGE_VIEW_THROTTLE_SECONDS = 43200;

function kotlinskidev_localize_page_view_data()
{
    if (is_single() || is_page()) {
        wp_localize_script('wp-typescript', 'kotlinskidev_ajax', array(
            'restUrl' => rest_url(KOTLINSKIDEV_REST_NAMESPACE . KOTLINSKIDEV_REST_ROUTE_PAGE_VIEW)
        ));
    }
}
add_action('wp_enqueue_scripts', 'kotlinskidev_localize_page_view_data', 20);

function kotlinskidev_increment_page_views($post_id)
{
    $current_views = get_post_meta($post_id, '_kotlinskidev_page_views', true);
    $current_views = $current_views ? intval($current_views) : 0;

    $new_views = $current_views + 1;
    update_post_meta($post_id, '_kotlinskidev_page_views', $new_views);

    update_post_meta($post_id, '_kotlinskidev_last_viewed', current_time('mysql'));

    return $new_views;
}

function kotlinskidev_page_view_throttle_key($post_id)
{
    $address = isset($_SERVER['REMOTE_ADDR']) ? (string) $_SERVER['REMOTE_ADDR'] : '';
    $agent = isset($_SERVER['HTTP_USER_AGENT']) ? (string) $_SERVER['HTTP_USER_AGENT'] : '';

    return 'kotlinskidev_pv_' . hash('sha256', $post_id . '|' . $address . '|' . $agent . wp_salt('nonce'));
}

function kotlinskidev_page_view_claim($post_id)
{
    $key = kotlinskidev_page_view_throttle_key($post_id);

    if (get_transient($key) !== false) {
        return false;
    }

    set_transient($key, 1, KOTLINSKIDEV_PAGE_VIEW_THROTTLE_SECONDS);

    return true;
}

function kotlinskidev_is_countable_post($post_id)
{
    $post = $post_id > 0 ? get_post($post_id) : null;

    return $post && $post->post_status === 'publish' && is_post_type_viewable($post->post_type);
}

function kotlinskidev_record_page_view($post_id)
{
    if (!kotlinskidev_is_countable_post($post_id) || !kotlinskidev_page_view_claim($post_id)) {
        return false;
    }

    kotlinskidev_increment_page_views($post_id);

    return true;
}

function kotlinskidev_rest_track_page_view(WP_REST_Request $request)
{
    kotlinskidev_record_page_view(absint($request->get_param('post_id')));

    $response = new WP_REST_Response(null, 204);
    $response->header('Cache-Control', 'no-store');

    return $response;
}

function kotlinskidev_register_page_view_route()
{
    register_rest_route(KOTLINSKIDEV_REST_NAMESPACE, KOTLINSKIDEV_REST_ROUTE_PAGE_VIEW, array(
        'methods' => 'POST',
        'callback' => 'kotlinskidev_rest_track_page_view',
        'permission_callback' => '__return_true',
        'args' => array(
            'post_id' => array(
                'type' => 'integer',
                'required' => true,
                'sanitize_callback' => 'absint',
            ),
        ),
    ));
}
add_action('rest_api_init', 'kotlinskidev_register_page_view_route');

function kotlinskidev_get_page_views($post_id)
{
    $views = get_post_meta($post_id, '_kotlinskidev_page_views', true);
    return $views ? intval($views) : 0;
}

function kotlinskidev_get_popular_posts($limit = 6, $post_types = array('post', 'page'))
{
    $lang = function_exists('pll_current_language') ? pll_current_language() : '';
    $cache_key = KOTLINSKIDEV_CACHE_PREFIX . 'popular_posts_' . md5($limit . '|' . implode(',', (array) $post_types) . '|' . $lang);
    $post_ids  = get_transient($cache_key);

    if ($post_ids === false) {
        $args = array(
            'post_type' => $post_types,
            'post_status' => 'publish',
            'posts_per_page' => $limit * 2,
            'meta_key' => '_kotlinskidev_page_views',
            'orderby' => 'meta_value_num',
            'order' => 'DESC',
            'fields' => 'ids',
            'no_found_rows' => true,
            'update_post_meta_cache' => false,
            'update_post_term_cache' => false,
            'meta_query' => array(
                'relation' => 'AND',
                array(
                    'key' => '_kotlinskidev_page_views',
                    'compare' => 'EXISTS'
                )
            )
        );
        $args = kotlinskidev_apply_seo_noindex_exclusion($args);

        $post_ids = ( new WP_Query($args) )->posts;
        set_transient($cache_key, $post_ids, 15 * MINUTE_IN_SECONDS);
    }

    if (empty($post_ids)) {
        return new WP_Query(array('post__in' => array(0), 'lang' => ''));
    }

    return new WP_Query(array(
        'post__in' => $post_ids,
        'orderby' => 'post__in',
        'post_type' => $post_types,
        'post_status' => 'publish',
        'posts_per_page' => count($post_ids),
        'no_found_rows' => true,
        'lang' => '',
    ));
}

function kotlinskidev_add_views_column($columns)
{
    $columns['page_views'] = 'Page Views';
    return $columns;
}
add_filter('manage_posts_columns', 'kotlinskidev_add_views_column');
add_filter('manage_pages_columns', 'kotlinskidev_add_views_column');

function kotlinskidev_show_views_column($column, $post_id)
{
    if ($column === 'page_views') {
        $views = kotlinskidev_get_page_views($post_id);
        echo $views > 0 ? number_format($views) : '—';
    }
}
add_action('manage_posts_custom_column', 'kotlinskidev_show_views_column', 10, 2);
add_action('manage_pages_custom_column', 'kotlinskidev_show_views_column', 10, 2);

function kotlinskidev_views_column_sortable($columns)
{
    $columns['page_views'] = '_kotlinskidev_page_views';
    return $columns;
}
add_filter('manage_edit-post_sortable_columns', 'kotlinskidev_views_column_sortable');
add_filter('manage_edit-page_sortable_columns', 'kotlinskidev_views_column_sortable');

function kotlinskidev_views_column_orderby($query)
{
    if (!is_admin()) return;

    $orderby = $query->get('orderby');
    if ('_kotlinskidev_page_views' === $orderby) {
        $query->set('meta_key', '_kotlinskidev_page_views');
        $query->set('orderby', 'meta_value_num');
    }
}
add_action('pre_get_posts', 'kotlinskidev_views_column_orderby');

function kotlinskidev_add_post_id_meta()
{
    if (is_single() || is_page()) {
        global $post;
        if ($post && $post->ID) {
            echo '<meta name="post-id" content="' . esc_attr($post->ID) . '">' . "\n";
        }
    }
}
add_action('wp_head', 'kotlinskidev_add_post_id_meta');
