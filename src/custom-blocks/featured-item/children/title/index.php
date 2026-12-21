<?php

/**
 * Featured Item Title
 *
 * Dynamic frontend rendering.
 */

function render_callback_featured_item_title_block($attributes, $content, $block)
{
	$postID = absint($block->context["wb-blocks/featuredItemID"] ?? 0);

	$postType = $block->context["wb-blocks/featuredItemType"] ?? "";

	if (!$postID || get_post_type($postID) !== $postType || get_post_status($postID) !== "publish") {
		return "";
	}
	$heading_level = max(2, min(6, (int) ($attributes["headingLevel"] ?? 2)));
	$tag_name = "h" . $heading_level;
	$wrapper_attributes = get_block_wrapper_attributes([
		"class" => "wbb-featured-item__title",
	]);

	ob_start();
	?>

	<<?php echo $tag_name; ?> <?php echo $wrapper_attributes; ?>>
		<a
			href="<?php echo esc_url(get_permalink($postID)); ?>"
			class="wbb-featured-item__headline-link"
		>
			<?php echo esc_html(get_the_title($postID)); ?>
		</a>
	</<?php echo $tag_name; ?>>

	<?php return ob_get_clean();
}
