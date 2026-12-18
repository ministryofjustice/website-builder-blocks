import { useBlockProps } from "@wordpress/block-editor";
import { useSelect } from "@wordpress/data";
import { store as coreStore } from "@wordpress/core-data";
import { decodeEntities } from "@wordpress/html-entities";

export default function featuredItemTitleEdit({ context }) {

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
		className: "wbb-featured-item__title",
	});

	const title = decodeEntities(
		selectedItem?.title?.rendered ?? "Featured item title"
	);

	return (
		<div { ...blockProps }>
			<a
				href="#"
				className="wbb-featured-item__headline-link"
				onClick={ (event) => event.preventDefault() }
			>
				{ title }
			</a>
		</div>
	);
}