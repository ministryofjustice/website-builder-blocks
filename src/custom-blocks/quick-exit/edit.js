import { __ } from "@wordpress/i18n";
import { InspectorControls, useBlockProps } from "@wordpress/block-editor";
import { PanelBody, TextControl, TextareaControl, ToggleControl, Notice } from "@wordpress/components";

export default function Edit({ attributes, setAttributes }) {
	const { buttonText, currentTabUrl, newTabUrl, floating, showKeyboardHelp, pageTopSRInfo } = attributes;

	const blockProps = useBlockProps({
		className: "wbb-quick-exit",
	});

	return (
		<>
			<InspectorControls>
				<PanelBody title={__("Quick exit settings", "wb_blocks")} initialOpen={true}>
					<Notice status="info" isDismissible={false}>
						{__(
							"Visitors can also exit the page by pressing the Shift key three times in quick succession.",
							"wb_blocks",
						)}
					</Notice>

					<TextControl
						label={__("Button text", "wb_blocks")}
						value={buttonText}
						onChange={value =>
							setAttributes({
								buttonText: value,
							})
						}
					/>

					<TextControl
						label={__("Current tab destination", "wb_blocks")}
						help={__("Replaces the page in the current tab.", "wb_blocks")}
						type="url"
						value={currentTabUrl}
						onChange={value =>
							setAttributes({
								currentTabUrl: value,
							})
						}
					/>

					<TextControl
						label={__("New tab destination", "wb_blocks")}
						help={__("Opens in a new tab and requests focus.", "wb_blocks")}
						type="url"
						value={newTabUrl}
						onChange={value =>
							setAttributes({
								newTabUrl: value,
							})
						}
					/>
				</PanelBody>
				<PanelBody title={__("Accessibility", "wb_blocks")} initialOpen={false}>
					<ToggleControl
						label={__("Show keyboard shortcut instructions", "wb_blocks")}
						help={__("When disabled, the instructions remain available to screen reader users.", "wb_blocks")}
						checked={showKeyboardHelp}
						onChange={value =>
							setAttributes({
								showKeyboardHelp: value,
							})
						}
					/>
					<TextareaControl
						label={__("Screen reader announcement", "wb_blocks")}
						help={__("This message is placed at the beginning of the page for screen reader users.", "wb_blocks")}
						value={pageTopSRInfo}
						rows={4}
						onChange={value =>
							setAttributes({
								pageTopSRInfo: value,
							})
						}
					/>
				</PanelBody>
				<PanelBody title={__("Positioning", "wb_blocks")} initialOpen={true}>
					<ToggleControl
						label={__("Floating button", "wb_blocks")}
						help={__("Keep the button visible when scrolling down the page.", "wb_blocks")}
						checked={floating}
						onChange={value =>
							setAttributes({
								floating: value,
							})
						}
					/>
				</PanelBody>
			</InspectorControls>

			<div {...blockProps}>
				<button type="button" className="wbb-quick-exit__button">
					<span className="wbb-quick-exit__label">{buttonText}</span>

					<span className={`wbb-quick-exit__instructions ${!showKeyboardHelp ? "wbb:sr-only" : ""}`}>
						{__("Press Shift three times to exit", "wb_blocks")}
					</span>

					<span className="wbb-quick-exit__indicators" aria-hidden="true">
						<span />
						<span />
						<span />
					</span>
				</button>
			</div>
		</>
	);
}
