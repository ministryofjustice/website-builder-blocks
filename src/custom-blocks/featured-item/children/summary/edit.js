import { useBlockProps } from "@wordpress/block-editor";
import { useSelect } from "@wordpress/data";
import { store as coreStore } from "@wordpress/core-data";

export default function featuredItemSummaryEdit({ context }) {

	const postID = Number(context["wb-blocks/featuredItemID"]);
	const postType = context["wb-blocks/featuredItemType"];

	const selectedItem = useSelect(
		(select) => {
			if (!postID || !postType) {
				return null;
			}

			return select(coreStore).getEntityRecord(
				"postType",
				postType,
				postID
			);
		},
		[postID, postType]
	);

	const blockProps = useBlockProps({
		className: "wbb-featured-item__summary",
	});

	return (
		<p { ...blockProps }>
			{ selectedItem?.post_summary || "No summary available" }
		</p>
	);
}