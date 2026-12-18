import {
	useBlockProps,
	RichText,
} from "@wordpress/block-editor";

export default function featuredItemLinkEdit({
	attributes,
	setAttributes
}) {

	const { featuredLinkText } = attributes;

	const blockProps = useBlockProps({
		className: "wbb-featured-item__link",
	});

	return (
		<div { ...blockProps }>
			<RichText
				tagName="a"
				value={ featuredLinkText }
				onChange={ (value) => setAttributes({
					featuredLinkText: value,
				}) }
				placeholder="Add link text"
				allowedFormats={[
					"core/bold",
					"core/italic",
				]}
			/>
		</div>
	);
}