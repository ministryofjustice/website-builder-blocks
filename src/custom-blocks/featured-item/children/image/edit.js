import {
	useBlockProps,
	InspectorControls,
	MediaUpload,
	MediaUploadCheck,
} from "@wordpress/block-editor";

import {
	PanelBody,
	Button,
	RangeControl,
	Placeholder,
	__experimentalToggleGroupControl as ToggleGroupControl,
	__experimentalToggleGroupControlOption as ToggleGroupControlOption,
} from "@wordpress/components";

import { useSelect } from "@wordpress/data";
import { store as coreStore } from "@wordpress/core-data";

export default function featuredItemImageEdit({
	attributes,
	setAttributes,
	context
}) {

	const {
		featuredCustomImageID,
		featuredImagePosition,
		featuredImageBorderRadius,
	} = attributes;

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

	const imageID = featuredCustomImageID
		|| selectedItem?.featured_media
		|| 0;

	const featuredMedia = useSelect(
		(select) => {
			return imageID
				? select(coreStore).getMedia(imageID)
				: null;
		},
		[imageID]
	);

	const imageURL =
		featuredMedia?.media_details?.sizes?.large?.source_url
		|| featuredMedia?.source_url
		|| "";

	let imagePos = "";

	switch (featuredImagePosition) {
		case "left":
			imagePos = "wbb:float-left wbb:mr-2";
			break;

		case "right":
			imagePos = "wbb:float-right wbb:ml-2";
			break;
	}

	const blockProps = useBlockProps({
		className: `wbb-featured-item__image-wrapper ${imagePos}`.trim(),
	});

	return (
		<>
			<InspectorControls>
				<PanelBody
					title="Image settings"
					initialOpen={ true }
				>
					<p>
						Select a custom image to override the featured image.
					</p>

					<MediaUploadCheck>
						<MediaUpload
							allowedTypes={ ["image"] }
							value={ featuredCustomImageID }
							onSelect={ (image) => setAttributes({
								featuredCustomImageID: image.id,
							}) }
							render={ ({ open }) => (
								<Button
									variant="secondary"
									onClick={ open }
								>
									{ featuredCustomImageID
										? "Replace custom image"
										: "Select custom image" }
								</Button>
							) }
						/>
					</MediaUploadCheck>

					{ !!featuredCustomImageID && (
						<Button
							variant="tertiary"
							onClick={ () => setAttributes({
								featuredCustomImageID: 0,
							}) }
						>
							Use featured image
						</Button>
					) }
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title="Image style"
					initialOpen={ true }
				>
					<RangeControl
						label="Image border radius"
						value={ featuredImageBorderRadius }
						onChange={ (value) => setAttributes({
							featuredImageBorderRadius: value,
						}) }
						min={ 0 }
						max={ 50 }
						step={ 1 }
						allowReset
					/>

					<ToggleGroupControl
						label="Image position"
						value={ featuredImagePosition }
						onChange={ (value) => setAttributes({
							featuredImagePosition: value,
						}) }
						isBlock
						__nextHasNoMarginBottom
					>
						<ToggleGroupControlOption
							value="top"
							label="Top"
						/>
						<ToggleGroupControlOption
							value="left"
							label="Left"
						/>
						<ToggleGroupControlOption
							value="right"
							label="Right"
						/>
					</ToggleGroupControl>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				{ imageURL ? (
					<img
						className="wbb-featured-item__image"
						src={ imageURL }
						alt={ featuredMedia?.alt_text ?? "" }
						style={{
							borderRadius: featuredImageBorderRadius != null
								? `${featuredImageBorderRadius}px`
								: undefined,
						}}
					/>
				) : (
					<Placeholder
						icon="format-image"
						label="Featured Item Image"
						instructions={ imageID
							? "Loading image"
							: "No featured image available. You can select a custom image." }
					/>
				) }
			</div>
		</>
	);
}