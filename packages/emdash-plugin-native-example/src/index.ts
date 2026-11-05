import { definePlugin } from "emdash";
import type { PluginDescriptor } from "emdash";

export interface ExamplePluginOptions {
	logUpdates?: boolean;
}

export function examplePlugin(
	options: ExamplePluginOptions = {},
): PluginDescriptor<ExamplePluginOptions> {
	return {
		id: "emdash-plugin-media-rotation",
		version: "0.1.0",
		format: "native",
		entrypoint: "@azydeco/emdash-plugin-media-rotation",
		options,
	};
}

export function createPlugin(options: ExamplePluginOptions = {}) {
	return definePlugin({
		id: "emdash-plugin-media-rotation",
		version: "0.1.0",
		capabilities: ["media:read", "content:read"],
		hooks: {
			"content:afterSave": async (event, ctx) => {
				if (!event.isNew && options.logUpdates === false) return;

				ctx.log.info("Content saved", {
					collection: event.collection,
					contentId: event.content.id,
					isNew: event.isNew,
				});
			},
		},
		admin: {
			settingsSchema: {
				string1: {
					type: "string",
					label: "String 1",
					description: "String to be searched for and replaced",
				},
				string2: {
					type: "string",
					label: "String 2",
				},
				enabled: {
					type: "boolean",
					label: "Swap strings",
					default: true,
				},
			},
		},
	});
}

export default createPlugin;
