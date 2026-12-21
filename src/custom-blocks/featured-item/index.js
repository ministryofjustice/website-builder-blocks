/**
 * Featured Item
 *
 * Block metadata — name, title, icon, category, keywords, attributes — lives in
 * block.json and is registered server-side from mojblocks.php. This file only
 * supplies the editor behaviour and the block styles.
 */
import { registerBlockType } from "@wordpress/blocks";
import { __ } from "@wordpress/i18n";
import { InnerBlocks } from "@wordpress/block-editor";

import edit from "./edit";
import metadata from "./block.json";

// Register child blocks.
import "./children/title";
import "./children/summary";
import "./children/date";
import "./children/link";
import "./children/image";

registerBlockType(metadata.name, {
	edit,
	save: () => <InnerBlocks.Content />,
});
