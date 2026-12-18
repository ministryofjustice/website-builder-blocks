import { useBlockProps } from "@wordpress/block-editor";
import { useSelect } from "@wordpress/data";
import { store as coreStore } from "@wordpress/core-data";
import { dateI18n, getSettings } from "@wordpress/date";

export default function featuredItemDateEdit({ context }) {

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
		className: "wbb-featured-item__date",
	});

	const dateFormat = getSettings().formats.date;

	const formattedDate = selectedItem?.date_gmt
		? dateI18n(dateFormat, selectedItem.date_gmt + "Z")
		: "Publication date";

	return (
		<p { ...blockProps }>
			{ formattedDate }
		</p>
	);
}