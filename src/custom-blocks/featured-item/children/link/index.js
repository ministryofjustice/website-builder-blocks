/**
 * Featured Item Link
 *
 * Displays the link to the selected featured item.
 */

import { registerBlockType } from "@wordpress/blocks";

import edit from "./edit";
import metadata from "./block.json";

registerBlockType(metadata.name, {
	edit,
	save: () => null,
});
