<?php

add_action("init", function () {
	if (!function_exists("wp_register_icon_collection")) {
		return;
	}

	$level = plugin_dir_path(dirname(__FILE__, 3));
	$icon_control_json = file_get_contents(plugin_dir_path(__FILE__) . "/icon-control-file.json");

	$icon_list = json_decode($icon_control_json, true);
	$default_variants = $icon_list["metadata"]["default-variants"];
	foreach ($icon_list["icons"] as $collection => $collection_icons) {
		$collection_name = strtolower("wb_blocks_$collection");
		wp_register_icon_collection($collection_name, [
			"label" => __($collection, "wb_blocks"),
		]);

		foreach ($collection_icons as $icon) {
			if ($icon["type"] == "Google") {
				$icon_root = $level . "/node_modules/@material-design-icons/svg";

				$icon_variants = $default_variants;
				if (array_key_exists("variants", $icon)) {
					$icon_variants = $icon["variants"];
				}

				foreach ($icon_variants as $variant) {
					$file_name = "{$icon_root}/{$variant}/{$icon["icon"]}.svg";
					$icon_name = count($icon_variants) === 1 ? $icon["name"] : $icon["name"] . " ($variant)";
					if (file_exists($file_name)) {
						wp_register_icon("$collection_name/{$icon["icon"]}_$variant", [
							"label" => $icon_name,
							"file_path" => $file_name,
						]);
					}
				}
			} else {
				// custom, non-google icons
			}
		}
	}
});
