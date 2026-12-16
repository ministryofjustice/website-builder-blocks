export const getBlockIcons = (blockType, icons) => {
	return Object.values(icons.icons)
		.flat()
		.flatMap(icon => (icon["other-blocks"]?.[blockType] ?? []).map(variant => `${variant}/${icon.icon}`));
};
