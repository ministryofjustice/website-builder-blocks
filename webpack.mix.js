const mix_ = require("laravel-mix");
const glob = require("glob");
// Load the full lodash build.
const _ = require("lodash");

// Sass compiler options.
// quietDeps: mute deprecation warnings from node_modules deps (govuk-frontend etc.) we can't fix.
// silenceDeprecations: mute @import + slash-division deprecations until our own scss is migrated to @use.
const sassOptions = {
	sassOptions: {
		precision: 8,
		outputStyle: "expanded",
		quietDeps: true,
		silenceDeprecations: ["import", "slash-div", "global-builtin", "color-functions", "mixed-decls"],
	},
};

mix_
	.webpackConfig({
		module: {
			rules: [
				{
					test: /.scss/,
					enforce: "pre",
					loader: "import-glob-loader",
				},
			],
		},
		externals: {
			lodash: "lodash",
		},
	})

	.setPublicPath("build/")
	.sass("style.scss", "style-frontend.min.css", sassOptions)
	.sass("style-gutenburg.scss", "style-gutenburg.min.css", sassOptions);

const frontendFiles = glob.sync("src/**/frontend.js");
mix_.js(frontendFiles, "frontend.min.js");

// Runtime files that PHP loads directly, so the plugin only needs src/ for its PHP.
mix_.copy("src/custom-blocks/table-of-contents/frontend.js", "build/custom-blocks/table-of-contents/frontend.js");
mix_.copyDirectory("src/custom-blocks/hmg-svg/svg", "build/custom-blocks/hmg-svg/svg");
mix_.copyDirectory("src/extended-core-blocks/icon/custom-icons", "build/custom-icons");
mix_.copyDirectory("src/icons", "build/icons");

if (mix_.inProduction()) {
	mix_.version();
} else {
	mix_.sourceMaps();
}

const fs = require("fs");
const path = require("path");

const iconConfig = JSON.parse(fs.readFileSync(path.resolve(__dirname, "src/icons/icon-list.json"), "utf8"));
const defaultVariants = iconConfig.metadata["default-variants"]?.google ?? [];

const copyIcon = (from, to) => {
	const dest = path.resolve(__dirname, to);
	fs.mkdirSync(path.dirname(dest), { recursive: true });
	fs.copyFileSync(path.resolve(__dirname, from), dest);
};

Object.values(iconConfig.icons)
	.flat()
	.forEach(icon => {
		if (icon.source === "google") {
			const blockVariants = Object.values(icon["other-blocks"] ?? {}).flat();

			const variants = [...(icon.variants ?? defaultVariants), ...blockVariants];

			// Set removes the duplicates, so each variant is copied only once
			[...new Set(variants)].forEach(variant =>
				copyIcon(
					`node_modules/@material-design-icons/svg/${variant}/${icon.icon}.svg`,
					`build/material-icons/${variant}/${icon.icon}.svg`,
				),
			);
		}
		// else - if not google, then the icons are custom, and they are all copied over
		// line 44 mix_.copyDirectory("src/extended-core-blocks/icon/custom-icons", "build/custom-icons");
	});
