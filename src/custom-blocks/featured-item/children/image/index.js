/**
 * Featured Item Image
 *
 * Displays the image for the selected featured item, or a replacement image.
 */

import { registerBlockType } from "@wordpress/blocks";

import edit from "./edit";
import metadata from "./block.json";

registerBlockType(metadata.name, {
	edit,
	save: () => null,
});
