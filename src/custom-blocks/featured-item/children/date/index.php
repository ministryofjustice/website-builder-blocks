<?php

/**
 * Featured Item Date.
 */

function render_callback_featured_item_date_block(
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

	$wrapper_attributes = get_block_wrapper_attributes([
		"class" => "wbb-featured-item__date",
	]);

	ob_start();
	?>

	<p <?php echo $wrapper_attributes; ?>>
		<span class="govuk-visually-hidden">
			<?php esc_html_e("Published on ", "wb_blocks"); ?>
		</span>

		<time datetime="<?php echo esc_attr(get_the_date("c", $postID)); ?>">
			<?php echo esc_html(get_the_date("", $postID)); ?>
		</time>
	</p>

	<?php

	return ob_get_clean();
}