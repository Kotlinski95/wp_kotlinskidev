<?php
$min_height         = absint( $attributes['minHeight'] ?? 80 );
$show_arrows        = (bool) ( $attributes['showArrows'] ?? true );
$show_pagination    = (bool) ( $attributes['showPagination'] ?? true );
$arrows_position    = sanitize_key( $attributes['arrowsPosition'] ?? 'sides' );
$nav_color          = sanitize_text_field( $attributes['navColor'] ?? '' );
$nav_color_hover    = (bool) ( $attributes['navColorOnHover'] ?? false );
$nav_placement      = sanitize_key( $attributes['navPlacement'] ?? 'inside' );
$transition_effect  = sanitize_key( $attributes['transitionEffect'] ?? 'slide' );

$effective_placement = $arrows_position === 'sides' ? 'inside' : $nav_placement;

$settings = wp_json_encode( [
	'showArrows'       => $show_arrows,
	'showPagination'   => $show_pagination,
	'loop'             => (bool) ( $attributes['loop'] ?? true ),
	'draggable'        => (bool) ( $attributes['draggable'] ?? true ),
	'autoplay'         => (bool) ( $attributes['autoplay'] ?? false ),
	'autoplayDelay'    => absint( $attributes['autoplayDelay'] ?? 5000 ),
	'lazyLoad'         => (bool) ( $attributes['lazyLoad'] ?? false ),
	'arrowsPosition'   => $arrows_position,
	'navColor'         => $nav_color,
	'navColorOnHover'  => $nav_color_hover,
	'navPlacement'     => $nav_placement,
	'transitionEffect' => $transition_effect,
	'autoHeight'       => (bool) ( $attributes['autoHeight'] ?? false ),
] ) ?: '{}';

$above_fold  = (bool) ( $block->parsed_block['attrs']['kotlinskidevAboveFold'] ?? $attributes['kotlinskidevAboveFold'] ?? false );
$slides_html = '';
foreach ( $block->inner_blocks as $i => $slide_block ) {
	$slide_block->attributes['slideIndex']            = $i;
	$slide_block->context['kotlinskidev/aboveFold'] = $above_fold;
	$slides_html .= $slide_block->render();
}

$inline_style = '--hero-min-height: calc(' . $min_height . 'svh - var(--admin-bar-offset, 0px))';

$first_slide_padding = $block->inner_blocks[0]->attributes['style']['spacing']['padding'] ?? null;
if ( is_array( $first_slide_padding ) ) {
	$padding_styles = wp_style_engine_get_styles( [ 'spacing' => [ 'padding' => $first_slide_padding ] ] );
	foreach ( $padding_styles['declarations'] ?? [] as $prop => $value ) {
		$inline_style .= '; --hero-nav-' . $prop . ': ' . $value;
	}
}

$wrapper_attributes = get_block_wrapper_attributes( [
	'class' => 'hero-carousel',
	'style' => $inline_style,
] );

$nav_class = 'carousel-nav carousel-nav--' . esc_attr( $arrows_position );
if ( $effective_placement === 'outside' ) {
	$nav_class .= ' carousel-nav--outside';
}
$slide_total = str_pad( (string) count( $block->inner_blocks ), 2, '0', STR_PAD_LEFT );
$counter     = $arrows_position !== 'sides' ? '<span class="carousel-nav__counter"><span class="carousel-nav__current">01</span> / ' . $slide_total . '</span>' : '';
$nav_html = '<div class="' . $nav_class . '"><div class="swiper-button-prev"></div>' . $counter . '<div class="swiper-button-next"></div></div>';

ob_start();
?>
<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- return value of get_block_wrapper_attributes(), already esc_attr()'d internally ?>>
	<div class="swiper hero-carousel__swiper" data-carousel-settings="<?php echo esc_attr( $settings ); ?>">
		<div class="swiper-wrapper">
			<?php echo $slides_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built from $slide_block->render(), WP core's own self-escaping block render pipeline ?>
		</div>
		<?php if ( $show_arrows && $effective_placement === 'inside' ) : ?>
			<?php echo $nav_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built from static markup plus esc_attr()-wrapped values only ?>
		<?php endif; ?>
		<?php if ( $show_pagination && $effective_placement === 'inside' && $arrows_position === 'sides' ) : ?>
			<div class="swiper-pagination"></div>
		<?php endif; ?>
	</div>
	<?php if ( $show_arrows && $effective_placement === 'outside' ) : ?>
		<?php echo $nav_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built from static markup plus esc_attr()-wrapped values only ?>
	<?php endif; ?>
</div>
<?php
$block_html = ob_get_clean();

if ( $nav_color ) {
	$prop      = $nav_color_hover ? '--carousel-nav-color-hover' : '--carousel-nav-color';
	$processor = new WP_HTML_Tag_Processor( $block_html );
	if ( $processor->next_tag() ) {
		$existing_style = trim( (string) ( $processor->get_attribute( 'style' ) ?? '' ) );
		$existing_style = '' !== $existing_style ? rtrim( $existing_style, ';' ) . '; ' : '';
		$processor->set_attribute( 'style', $existing_style . $prop . ': ' . $nav_color );
		$block_html = $processor->get_updated_html();
	}
}

echo $block_html; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- built from static markup plus esc_attr()-wrapped values only, style attribute escaped by WP_HTML_Tag_Processor
