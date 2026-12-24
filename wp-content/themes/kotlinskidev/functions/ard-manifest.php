<?php
const KOTLINSKIDEV_ARD_PATHS = array( '.well-known/ard.json', '.well-known/ai-catalog.json' );

function kotlinskidev_ard_manifest(): array
{
    $publisher = (string) wp_parse_url( home_url(), PHP_URL_HOST );

    return array(
        'specVersion' => '0.91',
        'entries'     => array(
            array(
                'identifier'            => 'urn:air:' . $publisher . ':site:llms',
                'displayName'           => get_bloginfo( 'name' ) . ' llms.txt',
                'type'                  => 'text/markdown',
                'url'                   => home_url( '/llms.txt' ),
                'representativeQueries' => array(
                    'What web development services does Kotlinskidev offer?',
                    'How can I contact Kotlinskidev about a website project?',
                ),
            ),
            array(
                'identifier'            => 'urn:air:' . $publisher . ':site:sitemap',
                'displayName'           => get_bloginfo( 'name' ) . ' sitemap',
                'type'                  => 'application/xml',
                'url'                   => home_url( '/sitemap_index.xml' ),
                'representativeQueries' => array(
                    'List all pages on kotlinskidev.com',
                    'Find Kotlinskidev blog articles',
                ),
            ),
        ),
    );
}

function kotlinskidev_serve_ard_manifest( WP $wp ): void
{
    if ( ! in_array( $wp->request, KOTLINSKIDEV_ARD_PATHS, true ) ) {
        return;
    }
    header( 'Access-Control-Allow-Origin: *' );
    header( 'Cache-Control: public, max-age=3600' );
    wp_send_json( kotlinskidev_ard_manifest(), 200 );
}
add_action( 'parse_request', 'kotlinskidev_serve_ard_manifest' );
