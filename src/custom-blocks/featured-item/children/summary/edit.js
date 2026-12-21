import { useBlockProps } from "@wordpress/block-editor";
import { useSelect } from "@wordpress/data";
import { store as coreStore } from "@wordpress/core-data";
import { Placeholder } from "@wordpress/components";

export default function featuredItemSummaryEdit({ context }) {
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
		className: "wbb-featured-item__summary",
	});

	return (
		<div {...blockProps}>
			{selectedItem?.post_summary?.trim() ? (
				<p>{selectedItem.post_summary}</p>
			) : (
				<Placeholder
					icon="text"
					label="Featured Item Summary"
					instructions="No summary currently available for the selected item.  If one is added later, it shall appear here."
				/>
			)}
		</div>
	);
}
