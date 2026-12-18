<?php

/**
 * Featured Item Image.
 */

function render_callback_featured_item_image_block(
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

	$customImageID = absint(
		$attributes["featuredCustomImageID"] ?? 0
	);

	$imageID = $customImageID ?: get_post_thumbnail_id($postID);

	if (!$imageID || !wp_attachment_is_image($imageID)) {
		return "";
	}

	$imagePosition = $attributes["featuredImagePosition"] ?? "top";

	$imageBorderRadius = isset($attributes["featuredImageBorderRadius"])
		? max(0, min(50, (int) $attributes["featuredImageBorderRadius"]))
		: null;

	$imagePos = "";

	switch ($imagePosition) {
		case "left":
			$imagePos = "wbb:float-left wbb:mr-2";
			break;

		case "right":
			$imagePos = "wbb:float-right wbb:ml-2";
			break;
	}

	$wrapper_attributes = get_block_wrapper_attributes([
		"class" => trim("wbb-featured-item__image-wrapper " . $imagePos),
	]);

	$image_attributes = [
		"class" => "wbb-featured-item__image",
	];

	if ($imageBorderRadius !== null) {
		$image_attributes["style"] =
			"border-radius: " . $imageBorderRadius . "px;";
	}

	$image = wp_get_attachment_image(
		$imageID,
		"large",
		false,
		$image_attributes
	);

	if (!$image) {
		return "";
	}

	ob_start();
	?>

	<div <?php echo $wrapper_attributes; ?>>
		<?php echo $image; ?>
	</div>

	<?php

	return ob_get_clean();
}