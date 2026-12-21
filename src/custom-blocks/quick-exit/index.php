<?php

function wb_blocks_render_quick_exit($attributes)
{
	ob_start();

	$button_text = $attributes["buttonText"] ?? "Exit this page";
	$current_tab_url = $attributes["currentTabUrl"] ?? "https://www.google.co.uk/";
	$new_tab_url = $attributes["newTabUrl"] ?? "https://www.bbc.co.uk/weather";
	$floating = $attributes["floating"] ?? true;
	$show_keyboard_help = $attributes["showKeyboardHelp"] ?? false;
	$page_top_sr_info = trim($attributes["pageTopSRInfo"] ?? "");
	
	$current_tab_url = esc_url_raw($current_tab_url, ["http", "https"]);
	$new_tab_url = esc_url_raw($new_tab_url, ["http", "https"]);


	if ($page_top_sr_info === "") {
		$page_top_sr_info = __(
			"This page has a quick exit facility. Press the Shift key three times in quick succession to leave this website.",
			"wb_blocks",
		);
	}

	if (!filter_var($current_tab_url, FILTER_VALIDATE_URL)) {
		$current_tab_url = "https://www.google.co.uk/";
	}

	if (!filter_var($new_tab_url, FILTER_VALIDATE_URL)) {
		$new_tab_url = "https://www.bbc.co.uk/weather";
	}

	$wrapper_attributes = get_block_wrapper_attributes([
		"class" => "wbb-quick-exit",
		"data-floating" => $floating ? "true" : "false",
		"data-announcement" => $page_top_sr_info,
	]);
	?>
	
	<div <?php echo $wrapper_attributes; ?>>
		<div class="wbb-quick-exit__placeholder">
			<div class="wbb-quick-exit__control">
				<a
					class="wbb-quick-exit__button"
					href="<?php echo esc_url($current_tab_url); ?>"
					data-new-tab-url="<?php echo esc_url($new_tab_url); ?>"
					rel="noreferrer noopener"
				>
					<span class="wbb:sr-only">
						<?php esc_html_e("Emergency: ", "wb_blocks"); ?>
					</span>

					<span class="wbb-quick-exit__label">
						<?php echo esc_html($button_text); ?>
					</span>

					<span
						class="wbb-quick-exit__instructions<?php echo !$show_keyboard_help ? " wbb:sr-only" : ""; ?>"
					>
						<?php esc_html_e("Press Shift three times to exit", "wb_blocks"); ?>
					</span>

					<span
						class="wbb-quick-exit__indicators"
						aria-hidden="true"
					>
						<span></span>
						<span></span>
						<span></span>
					</span>
				</a>
			</div>
		</div>
	</div>
	
	<?php return ob_get_clean();
}
