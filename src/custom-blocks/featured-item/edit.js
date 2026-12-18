import {
	PanelBody,
	SelectControl,
	TextControl,
	ToggleControl,
	Button,
    __experimentalToggleGroupControl as ToggleGroupControl,
    __experimentalToggleGroupControlOption as ToggleGroupControlOption,
	RangeControl
} from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import {
	MediaUpload,
	InspectorControls,
	useBlockProps,
} from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { store as coreStore } from '@wordpress/core-data';
import { Fragment } from '@wordpress/element';

const allowedMediaTypes = ['image'];
const noItemSelectedText = "No item selected"; // Text in editor to shew that no item will be displayed

export default function featuredItemEdit({ attributes, setAttributes} ) {

	const {
		featuredImage,
		featuredImagePosition,
		featuredImageBorderRadius,
		featuredItemType,
		featuredItemID,
		featuredItemHasDate,
		featuredLinkText,
		featuredCustomImage,
	} = attributes;

	const {
		allPostTypes,
	} = useSelect(
		( select ) => {

			const { getPostTypes } = select(
				coreStore
			);
			const allPostTypeList = getPostTypes(
				{ per_page: -1 }
			);
			return {
				allPostTypes: allPostTypeList
			};
		}
	);

	const {
		allItems,
	} = useSelect(
		( select ) => {
			if (featuredItemType != "") {

				const { getEntityRecords } = select(
					coreStore
				);

				const posts = getEntityRecords(
					'postType',
					featuredItemType,
					{ per_page: 24 } // restricts to the 25 options (including none)
				);

				return {
					allItems: posts
				};
			} else {
				return {
					allItems: false
				};
			}
		}
	);

	// getEntityRecords above only fetches the 24 most-recent posts of the type.
	// A featured item older than that window would be absent from allItems, so
	// the block would fall back to "No item selected" even though a valid item
	// is saved (the frontend still renders it, because index.php looks the post
	// up directly by ID). Fetch the saved item on its own so the selection
	// always resolves regardless of how much newer content exists.
	const {
		selectedItem,
	} = useSelect(
		( select ) => {
			if (featuredItemType != "" && featuredItemID && featuredItemID != 0) {

				const { getEntityRecord } = select(
					coreStore
				);

				return {
					selectedItem: getEntityRecord(
						'postType',
						featuredItemType,
						featuredItemID
					)
				};
			} else {
				return {
					selectedItem: null
				};
			}
		}
	);

	const featuredMedia = useSelect(
		(select) => {
			const imageID = selectedItem?.featured_media;

			if (!featuredImage || featuredCustomImage || !imageID) {
				return null;
			}

			return select(coreStore).getMedia(imageID);
		},
		[
			selectedItem?.featured_media,
			featuredImage,
			featuredCustomImage
		]
	);

	let itemTypes = [{
		label: "-",
		value: ""
	}]

	if (allPostTypes) {
		allPostTypes.forEach(thisPostType => {
			if (thisPostType.name != "Posts" && thisPostType.name != "Pages" && thisPostType.name != "Media" && thisPostType.viewable) {
				itemTypes.push({
					label: thisPostType.name,
					value: thisPostType.slug
				});
			}
		});
	}

	let docOptions = [
		{ label: "None", value: '0' },
	]

	var docList = [
		{ title: noItemSelectedText, summary: "", date: "date", image: "", imageID: 0}
	];

	if (Array.isArray( allItems )) {
		for (let i=0;i<allItems.length;i++) {
			docList[allItems[i].id] = {
				title: allItems[i]?.title?.rendered,
				summary: allItems[i]?.post_summary ?? "",
				date: allItems[i]?.date,
				imageID: allItems[i]?.featured_media
			}
			docOptions.push({
				label: allItems[i].title.rendered,
				value: allItems[i].id
			});
		}
	}

	// Merge in the separately-fetched saved item when it falls outside the 24
	// records loaded above, so a valid selection still previews and stays listed
	// in the "Select item" dropdown.
	if (selectedItem && selectedItem.id && !docList[selectedItem.id]) {
		docList[selectedItem.id] = {
			title: selectedItem?.title?.rendered,
			summary: selectedItem?.post_summary,
			date: selectedItem?.date,
			imageID: selectedItem?.featured_media
		}
		docOptions.push({
			label: selectedItem.title.rendered,
			value: selectedItem.id
		});
	}

	// apiVersion 3: the wrapper element must carry the props returned by
	// useBlockProps. It supplies the generated block class, the user's custom
	// classes and the is-style-* class from the registered block styles — all of
	// which used to be applied by reading the className attribute by hand.
	//
	// Called bare rather than with a className because edit() returns early
	// while items are loading, and that branch renders a spinner rather than the
	// featured item itself. The block classes are merged in on the main branch
	// below, where itemPreviewClass is also known.
	const blockProps = useBlockProps();

	const removeImage = () => {
		setAttributes({
			featuredCustomImage: "",
		});
	};

	const setItemType = newItemType => {
		setAttributes({
			featuredItemType: newItemType,
			featuredItemID: "0",
			featuredCustomImage: "",
		});
	};

	const setFeaturedItem = newItemID => {
		setAttributes({
			featuredCustomImage: "", //removes image on item change
			featuredItemID: newItemID,
		});
	};

	const setImage = newImage => {
		setAttributes({ featuredImage: newImage });
	};

	const setHasDate = newDateSetting => {
		setAttributes({ featuredItemHasDate: newDateSetting });
	};

	const setLinkText = newLinkText => {
		setAttributes({ featuredLinkText: newLinkText });
	};

	const inspectorControls = (
		<>
			<InspectorControls>
				<PanelBody
					title={__('Featured Item settings')}
					initialOpen={true}
				>
					<SelectControl
						label="Select item type"
						value={ featuredItemType }
						options={ itemTypes }
						onChange={ setItemType }
					/>

					<SelectControl
						label="Select item"
						value={ featuredItemID }
						options={ docOptions }
						onChange={ setFeaturedItem }
						help={
							featuredCustomImage
							? 'The custom image will be removed on change'
							: ''
						}
					/>

					{(!!docList[featuredItemID]?.imageID && !featuredCustomImage) && (
						<>
							<ToggleControl
								label="Show/hide image"
								help={
									featuredImage === true
									? 'The image will be displayed, you can choose a different image below'
									: 'The image will be hidden'
								}
								checked={ featuredImage }
								onChange={ setImage }
							/>
						</>
					)}

					<ToggleControl
						label="Show/hide publish date"
						help={
							featuredItemHasDate === false
							? 'The date will be hidden'
							: 'The date will be displayed'
						}
						checked={ featuredItemHasDate }
						onChange={ setHasDate }
					/>

					<TextControl
						label="Link text"
						help="Leave blank for no link, the title will still link to the article"
						value={ featuredLinkText }
						onChange={ setLinkText }
					/>
					<h2>
						Custom image
					</h2>
					<p>
						Add a specific image for this item
					</p>
					<MediaUpload
						buttonProps={{
							className: 'change-image',
						}}
						onSelect={ (image) => {
							setAttributes({
								featuredCustomImage:
									image.sizes?.large?.url
									|| image.sizes?.full?.url
									|| image.url
									|| "",
							});
						} }
						allowedTypes={ allowedMediaTypes }
						type="image"
						value={ featuredCustomImage }
						render={({ open }) => (
							<Fragment>
								<Button className={'button'}
									onClick={open}
								>
									Select {featuredCustomImage ? 'a different ' : '' }image
								</Button>
								{featuredCustomImage && (
									<Button
										className={'button'}
										onClick={ removeImage }
									>
										Remove image
									</Button>
								)}
							</Fragment>
						)}
					/>
				</PanelBody>
			</InspectorControls>
			{(featuredCustomImage || (featuredImage && docList[featuredItemID]?.imageID)) && (
				<InspectorControls group="styles">
					<PanelBody
						title="Image style"
						initialOpen={ true }
					>
						<RangeControl
							label="Image border radius"
							value={ attributes.featuredImageBorderRadius }
							onChange={ ( value ) => setAttributes({
								featuredImageBorderRadius: value
							}) }
							min={ 0 }
							max={ 50 }
							step={ 1 }
							allowReset
						/>
						<ToggleGroupControl
							label="Image position"
							value={ attributes.featuredImagePosition }
							onChange={ ( value ) => setAttributes({
								featuredImagePosition: value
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
			)}
		</>
	);
	if (!Array.isArray( allItems ) && allItems !== false) {
		// allItems is null (items from getEntityRecords not loaded yet)
		return (
			<div { ...blockProps }>
				<div className="wbb-spinner"></div>
				<div className="wbb-spinner-text">Loading</div>
			</div>
		);
	} else {
		// allItems is array or is false (false = no post type selected)
		let itemTitle, itemDate, itemImage, itemPreviewClass, itemSummary = false;

		itemPreviewClass = "";
		if (docList[featuredItemID]) {
			itemTitle = docList[featuredItemID]?.title;
			itemSummary = docList[featuredItemID]?.summary;
			itemDate = datify(docList[featuredItemID]?.date);
			itemImage = featuredCustomImage
				|| featuredMedia?.media_details?.sizes?.large?.source_url
				|| featuredMedia?.source_url
				|| "";
		} else {
			itemTitle = noItemSelectedText;
		}

		if (itemTitle == noItemSelectedText) {
			itemDate = "Select a different item or item type";
			itemPreviewClass += "wbb-featured-item--empty";
		}

		let imagePos = "";

		switch (featuredImagePosition) {
			case "left":
				imagePos = "wbb:float-left wbb:mr-2 wbb:max-w-[40%]";
				break;

			case "right":
				imagePos = "wbb:float-right wbb:ml-2 wbb:max-w-[40%]";
				break;
		}

		return (
			<Fragment >
				{ inspectorControls }
				<div { ...blockProps } className={ `${ blockProps.className } wbb-featured-item`.trim() }>
					{ /*
					  * itemPreviewClass (wbb-featured-item--empty) goes on this
					  * inner element rather than the block wrapper above.
					  *
					  * Its "Nothing selected" banner is drawn with an ::after
					  * pseudo-element. Under apiVersion 3 the wrapper above is the
					  * block's own element, and Gutenberg draws the selection outline
					  * with ::after and inset: 0 on it — so the two rules merge and the
					  * banner stretches to fill the whole block when selected.
					  */ }
					<div className={`wbb-featured-item__item ${itemPreviewClass}`}>
						{(itemImage && (featuredImage || featuredCustomImage)) &&
							<img
								className={`wbb-featured-item__image wbb:mb-2 ${imagePos}`}
								src={itemImage}
								alt={ featuredCustomImage ? "" : (featuredMedia?.alt_text ?? "") }
								style={{
									borderRadius: featuredImageBorderRadius !== undefined
										? `${featuredImageBorderRadius}px`
										: undefined
								}}
							/>
						}
						<div className="">
							<div className="" >
								<a href="#" className="wbb:bold wbb-featured-item__headline-link" >
									{ itemTitle }
								</a>
							</div>
							{itemSummary && (
								<p>
									{ itemSummary }
								</p>
							)}
							{featuredItemHasDate && itemDate && (
								<p className="wbb-featured-item__date" >
									{itemDate}
								</p>
							)}
							{featuredLinkText?.trim() && (
								<a href="#">
									{ featuredLinkText }
								</a>
							)}
						</div>
					</div>
				</div>
			</Fragment>
		);
	}
}


function datify(value) {
    if (!value) return "Date";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Date";

    return date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}
