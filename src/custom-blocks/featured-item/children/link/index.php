<?php

/**
 * Featured Item Link.
 */

function render_callback_featured_item_link_block(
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

	$linkText = $attributes["featuredLinkText"] ?? "Read full article";

	if (trim(wp_strip_all_tags($linkText)) === "") {
		return "";
	}

	$wrapper_attributes = get_block_wrapper_attributes([
		"class" => "wbb-featured-item__link",
	]);

	ob_start();
	?>

	<div <?php echo $wrapper_attributes; ?>>
		<a href="<?php echo esc_url(get_permalink($postID)); ?>">
			<?php echo wp_kses($linkText, [
				"strong" => [],
				"em" => [],
				"b" => [],
				"i" => [],
			]); ?>
		</a>
	</div>

	<?php

	return ob_get_clean();
}