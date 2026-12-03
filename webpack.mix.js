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

if (mix_.inProduction()) {
	mix_.version();
} else {
	mix_.sourceMaps();
}

const fs = require("fs");
const path = require("path");

const iconConfig = JSON.parse(fs.readFileSync(path.resolve(__dirname, "assets/icons/icon-control-file.json"), "utf8"));

// Copying any registered icons over from the node_modules directory to the build dir
const defaultVariants = iconConfig.metadata["default-variants"] || [];
const patterns = [];
const copied = new Set();

Object.values(iconConfig.icons).forEach(category => {
	category.forEach(icon => {
		if (icon.source !== "google") {
			return;
		}

		const variants = icon.variants || defaultVariants;

		variants.forEach(variant => {
			const key = `${variant}/${icon.icon}`;

			if (copied.has(key)) {
				return;
			}

			copied.add(key);

			patterns.push({
				from: path.resolve(__dirname, `node_modules/@material-design-icons/svg/${variant}/${icon.icon}.svg`),
				to: path.resolve(__dirname, `build/material-icons/${variant}/${icon.icon}.svg`),
			});
		});
	});
});

const additionalIcons = JSON.parse(
	fs.readFileSync(
		path.resolve(__dirname, "assets/icons/additional-icon-list.json"),
		"utf8"
	)
);

Object.values(additionalIcons.icons).forEach((group) => {
	group.forEach((iconPath) => {
		const [variant, iconFile] = iconPath.split("/");

		const icon = iconFile.replace(".svg", "");

		const key = `${variant}/${icon}`;

		if (copied.has(key)) {
			return;
		}

		copied.add(key);

		patterns.push({
			from: path.resolve(
				__dirname,
				`node_modules/@material-design-icons/svg/${variant}/${icon}.svg`
			),
			to: path.resolve(
				__dirname,
				`build/material-icons/${variant}/${icon}.svg`
			),
		});
	});
});

patterns.forEach(({ from, to }) => {
	mix_.copy(from, to);
});

// If a mix-manifest.json has been created, but is empty, delete it.
const manifestPath = path.resolve(__dirname, "mix-manifest.json");

mix_.then(() => {
    if (!fs.existsSync(manifestPath)) {
        return;
    }

    const manifest = JSON.parse(
        fs.readFileSync(manifestPath, "utf8")
    );

    if (Object.keys(manifest).length === 0) {
        fs.unlinkSync(manifestPath);
        console.log("Removed empty mix-manifest.json");
    }
});
