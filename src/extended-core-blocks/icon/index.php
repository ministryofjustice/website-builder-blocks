<?php

add_action( "init", function() {

	if ( ! function_exists( "wp_register_icon_collection" ) ) {
		return;
	}

	$level = plugin_dir_path( dirname( dirname( dirname( __FILE__ ) ) ) );
	$icon_root = $level . "assets/icons";

	$count = 0;
	foreach ( glob( $icon_root . "/*", GLOB_ONLYDIR ) as $category_dir ) {

		$cat = sanitize_title( basename( $category_dir ) );
		$collection = "wb_blocks_{$cat}";

		wp_register_icon_collection(
			$collection,
			[
				"label" => __( "Google Icons ({$cat})", "wb_blocks" ),
			]
		);

		foreach ( glob( $category_dir . "/*", GLOB_ONLYDIR ) as $icon_dir ) {

			$icon_name = basename( $icon_dir );

			/*
			 * Register the normal icon in the library.
			 */
			$normal_svg = "{$icon_dir}/materialicons/24px.svg";

			if ( file_exists( $normal_svg ) ) {

				wp_register_icon(
					"{$collection}/{$icon_name}_materialicons",
					[
						"label" => $icon_name,
						"file_path" => $normal_svg,
					]
				);
				$count++;
			}

			/*
			 * Register hidden variants.
			 * These can be selected programmatically,
			 * but won't appear separately in the picker.
			 */
			$extra_variants = [
				"materialiconsoutlined",
				"materialiconsround",
				"materialiconssharp",
				"materialiconstwotone",
			];

			foreach ( $extra_variants as $variant ) {

				$svg = "{$icon_dir}/{$variant}/24px.svg";

				if ( ! file_exists( $svg ) ) {
					continue;
				}

				$count++;

				wp_register_icon(
					"{$collection}/{$icon_name}_{$variant}",
					[
						"label" => "{$icon_name} ({$variant})",
						"file_path" => $svg,
					]
				);
			}
		}
	}
//	echo $count;
//	die();
} );