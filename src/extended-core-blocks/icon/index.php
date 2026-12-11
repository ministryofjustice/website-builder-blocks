<?php

add_action("init", function () {
	if (!function_exists("wp_register_icon_collection")) {
		return;
	}

	$level = plugin_dir_path(dirname(__FILE__, 3));
	$icon_control_json = $level . "/assets/icons/icon-control-file.json";
	if (!file_exists($icon_control_json)) {
		error_log("Missing file: $icon_control_json");
		return;
	}
	$icon_control = file_get_contents($icon_control_json);

	$icon_list = json_decode($icon_control, true);
	$variants = $icon_list["metadata"]["variant-info"];
	$default_variants = $icon_list["metadata"]["default-variants"];
	foreach ($icon_list["icons"] as $collection => $collection_icons) {
		$collection_name = strtolower("wb_blocks_$collection");
		wp_register_icon_collection($collection_name, [
			"label" => __($collection, "wb_blocks"),
		]);

		foreach ($collection_icons as $icon) {
			if ($icon["source"] == "google") {
				$icon_root = $level . "/build/material-icons";

				$icon_variants = $default_variants["google"];
				if (array_key_exists("variants", $icon)) {
					$icon_variants = $icon["variants"];
				}

				foreach ($icon_variants as $variant) {
					$file_name = "{$icon_root}/{$variant}/{$icon["icon"]}.svg";
					$icon_name =
						count($icon_variants) === 1
							? $icon["name"]
							: $icon["name"] . " ({$variants["google"][$variant]})";
					if (file_exists($file_name)) {
						wp_register_icon("$collection_name/{$icon["icon"]}_$variant", [
							"label" => $icon_name,
							"file_path" => $file_name,
						]);
					}
				}
			} elseif ($icon["source"] == "here") {
				// custom, non-google icons
				$icon_name = $icon["name"];
				$icon_root = $level . "/build/custom-icons";
				$icon_path = "$icon_root/${icon["icon"]}.svg";
				$custom_icons = glob("$icon_root/*.svg") ?: [];
				if (!in_array($icon_path, $custom_icons)) {
					continue;
				}
				wp_register_icon("$collection_name/{$icon["icon"]}_custom", [
					"label" => $icon_name,
					"file_path" => $icon_path,
				]);
			}
		}
	}
});
