<?php

/**
 * Featured Item Summary.
 */

function render_callback_featured_item_summary_block(
	$attributes,
	$content,
	$block
) {
	$postID = absint(
		$block->context["wb-blocks/featuredItemID"] ?? 0
	);

	$postType = $block->context["wb-blocks/featuredItemType"] ?? "";

	if (
		!$postID ||
		get_post_type($postID) !== $postType ||
		get_post_status($postID) !== "publish"
	) {
		return "";
	}

	$summary = get_post_meta($postID, "post_summary", true);

	if (trim($summary) === "") {
		return "";
	}

	$wrapper_attributes = get_block_wrapper_attributes([
		"class" => "wbb-featured-item__summary",
	]);

	ob_start();
	?>

	<p <?php echo $wrapper_attributes; ?>>
		<?php echo esc_html($summary); ?>
	</p>

	<?php

	return ob_get_clean();
}