/**
 * Extend core WP icon block
 */
import { addFilter } from "@wordpress/hooks";
import { createHigherOrderComponent } from "@wordpress/compose";
import { InspectorControls } from "@wordpress/block-editor";
import { PanelBody, RadioControl } from "@wordpress/components";

function getVariant( icon ) {

	if ( icon?.endsWith( "_materialiconsoutlined" ) ) {
		return "materialiconsoutlined";
	}

	if ( icon?.endsWith( "_materialiconsround" ) ) {
		return "materialiconsround";
	}

	return "materialicons";
}

function swapVariant( icon, variant ) {

	if ( ! icon ) {
		return icon;
	}

	const variants = [
		"materialicons",
		"materialiconsoutlined",
		"materialiconsround",
		"materialiconssharp",
		"materialiconstwotone",
	];

	for ( const currentVariant of variants ) {

		const suffix = `_${ currentVariant }`;

		if ( icon.endsWith( suffix ) ) {
			return icon.replace(
				suffix,
				`_${ variant }`
			);
		}
	}

	return icon;
}

const iconHandling = createHigherOrderComponent(
	( BlockEdit ) =>
		( props ) => {

			if ( props.name !== "core/icon" ) {
				return <BlockEdit { ...props } />;
			}

			const icon = props.attributes.icon || "";

			if (
				! icon.includes( "_materialicons" )
			) {
				return <BlockEdit { ...props } />;
			}

			return (
				<>
					<BlockEdit { ...props } />

					<InspectorControls group="styles">
						<PanelBody
							title="Google Material Style"
							initialOpen={ true }
						>
							<RadioControl
								selected={ getVariant( icon ) }
								options={ [
									{
										label: "Normal",
										value: "materialicons",
									},
									{
										label: "Outline",
										value: "materialiconsoutlined",
									},
									{
										label: "Rounded",
										value: "materialiconsround",
									},
									{
										label: "Sharp",
										value: "materialiconssharp",
									},
									{
										label: "Two tone",
										value: "materialiconstwotone",
									},
								] }
								onChange={ ( variant ) => {
									props.setAttributes( {
										icon: swapVariant(
											icon,
											variant
										),
									} );
								} }
							/>
						</PanelBody>
					</InspectorControls>
				</>
			);
		},
	"iconHandling"
);

addFilter(
	"editor.BlockEdit",
	"wb_blocks/icon_handling",
	iconHandling
);