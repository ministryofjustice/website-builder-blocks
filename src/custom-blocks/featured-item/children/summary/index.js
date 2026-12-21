/**
 * Featured Item Summary
 *
 * Displays the title of the selected featured item.
 */

import { registerBlockType } from "@wordpress/blocks";

import edit from "./edit";
import metadata from "./block.json";

registerBlockType(metadata.name, {
	edit,
	save: () => null,
});
