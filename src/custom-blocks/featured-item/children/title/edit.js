import { useBlockProps, BlockControls, HeadingLevelDropdown } from "@wordpress/block-editor";
import { useSelect } from "@wordpress/data";
import { store as coreStore } from "@wordpress/core-data";
import { decodeEntities } from "@wordpress/html-entities";

export default function featuredItemTitleEdit({ context, attributes, setAttributes }) {
	const postID = Number(context["wb-blocks/featuredItemID"]);
	const postType = context["wb-blocks/featuredItemType"];

	const selectedItem = useSelect(
		select => {
			if (!postID || !postType) {
				return null;
			}

			return select(coreStore).getEntityRecord("postType", postType, postID);
		},
		[postID, postType],
	);

	const blockProps = useBlockProps({
		className: "wbb-featured-item__title",
	});

	const title = decodeEntities(selectedItem?.title?.rendered ?? "Featured item title");
	const { headingLevel } = attributes;
	const TagName = `h${headingLevel}`;

	return (
		<>
			<BlockControls group="block">
				<HeadingLevelDropdown
					value={headingLevel}
					onChange={value =>
						setAttributes({
							headingLevel: value,
						})
					}
					options={[2, 3, 4, 5, 6]}
				/>
			</BlockControls>

			<TagName {...blockProps}>
				<a href="#" className="wbb-featured-item__headline-link" onClick={event => event.preventDefault()}>
					{title}
				</a>
			</TagName>
		</>
	);
}
