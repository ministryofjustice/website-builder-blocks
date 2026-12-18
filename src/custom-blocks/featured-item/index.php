<?php

/**
 * Featured Item block (parent)
 * Frontend PHP code
 *
 * Uses WordPress' dynamic block method
 * https://developer.wordpress.org/block-editor/tutorials/block-tutorial/creating-dynamic-blocks/
 *
 * @package website builder blocks
 *
 */

/**
 * Load Featured Item child blocks.
 */
foreach (glob(__DIR__ . "/children/*/index.php") as $child_file) {
	require_once $child_file;
}

/**
 * Expose post summaries through the REST API.
 */
add_action("rest_api_init", function () {

	$post_types = get_post_types([
		"show_in_rest" => true,
	], "names");

	register_rest_field(array_values($post_types), "post_summary", [
		"get_callback" => function ($post) {
			return get_post_meta(
				$post["id"],
				"post_summary",
				true
			);
		},
		"schema" => [
			"type" => "string",
			"context" => ["view", "edit"],
			"readonly" => true,
		],
	]);

});

/**
 * Render the Featured Item parent block.
 */
function render_callback_featured_item_block($attributes, $content)
{
	$postID = absint($attributes["featuredItemID"] ?? 0);
	$postType = $attributes["featuredItemType"] ?? "";

	if (
		!$postID ||
		get_post_type($postID) !== $postType ||
		get_post_status($postID) !== "publish"
	) {
		return "";
	}

	$wrapper_attributes = get_block_wrapper_attributes([
		"class" => "wbb-featured-item",
	]);

	ob_start();
	?>

	<div <?php echo $wrapper_attributes; ?>>
		<div class="wbb-featured-item__item">
			<?php echo $content; ?>
		</div>
	</div>

	<?php

	return ob_get_clean();
}
