import {
	PanelBody,
	SelectControl,
} from "@wordpress/components";

import {
	InspectorControls,
	InnerBlocks,
	useBlockProps,
} from "@wordpress/block-editor";

import { useSelect } from "@wordpress/data";
import { store as coreStore } from "@wordpress/core-data";
import { decodeEntities } from "@wordpress/html-entities";

const ALLOWED_BLOCKS = [
	"wb-blocks/featured-item-title",
	"wb-blocks/featured-item-summary",
	"wb-blocks/featured-item-date",
	"wb-blocks/featured-item-link",
	"wb-blocks/featured-item-image",
];

const TEMPLATE = [
	["wb-blocks/featured-item-title"],
	["wb-blocks/featured-item-summary"],
	["wb-blocks/featured-item-date"],
	["wb-blocks/featured-item-link"],
	["wb-blocks/featured-item-image"],
];

export default function featuredItemEdit({ attributes, setAttributes }) {

	const {
		featuredItemType,
		featuredItemID,
	} = attributes;

	const blockProps = useBlockProps({
		className: "wbb-featured-item",
	});

	const { allPostTypes, allItems, selectedItem } = useSelect(
		(select) => {

			const {
				getPostTypes,
				getEntityRecords,
				getEntityRecord,
			} = select(coreStore);

			return {
				allPostTypes: getPostTypes({
					per_page: -1,
				}),

				allItems: featuredItemType
					? getEntityRecords(
						"postType",
						featuredItemType,
						{
							per_page: 24,
							status: "publish",
						}
					)
					: [],

				selectedItem: featuredItemType && Number(featuredItemID)
					? getEntityRecord(
						"postType",
						featuredItemType,
						Number(featuredItemID)
					)
					: null,
			};
		},
		[featuredItemType, featuredItemID]
	);

	const itemTypes = [
		{ label: "-", value: "" },
	];

	if (Array.isArray(allPostTypes)) {
		allPostTypes.forEach((postType) => {
			if (
				postType.viewable &&
				!["post", "page", "attachment"].includes(postType.slug)
			) {
				itemTypes.push({
					label: postType.name,
					value: postType.slug,
				});
			}
		});
	}

	const docOptions = [
		{ label: "None", value: "0" },
	];

	if (Array.isArray(allItems)) {
		allItems.forEach((item) => {
			docOptions.push({
				label: decodeEntities(item.title.rendered),
				value: String(item.id),
			});
		});
	}

	// Include the saved item if it falls outside the 24 most recent posts.
	if (
		selectedItem?.id &&
		!docOptions.some(
			(option) => option.value === String(selectedItem.id)
		)
	) {
		docOptions.push({
			label: decodeEntities(selectedItem.title.rendered),
			value: String(selectedItem.id),
		});
	}
	const isLoading = !!featuredItemType && allItems == null;
	const isEmpty = !isLoading && !Number(featuredItemID);
	return (
		<>
			<InspectorControls>
				<PanelBody
					title="Featured Item settings"
					initialOpen={ true }
				>
					<SelectControl
						label="Select item type"
						value={ featuredItemType }
						options={ itemTypes }
						onChange={ (value) => setAttributes({
							featuredItemType: value,
							featuredItemID: "0",
						}) }
					/>

					<SelectControl
						label="Select item"
						value={ featuredItemID }
						options={ docOptions }
						disabled={ !featuredItemType || isLoading }
						help={ isLoading ? "Loading items…" : undefined }
						onChange={ (value) => setAttributes({
							featuredItemID: value,
						}) }
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				{ isLoading && (
					<div role="status">
						<div className="wbb-spinner" aria-hidden="true"></div>
						<div className="wbb-spinner-text">Loading</div>
					</div>
				) }

				{ isEmpty && (
					<p className="wbb-featured-item__placeholder">
						Select a featured item from the block settings.
					</p>
				) }

				<div className={`wbb-featured-item__item${isEmpty ? " wbb-featured-item--empty" : ""}`}>
					<InnerBlocks
						allowedBlocks={ ALLOWED_BLOCKS }
						template={ TEMPLATE }
						templateLock={ false }
					/>
				</div>
			</div>
		</>
	);
}