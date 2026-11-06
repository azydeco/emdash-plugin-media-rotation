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
		capabilities: ["media:read", "content:read", "hooks.page-fragments:register"],
		hooks: {
			"plugin:install": async (_event, ctx) => {
				if ((await ctx.settings.get<string>("string1")) === null) {
					await ctx.settings.set("string1", "");
				}
				if ((await ctx.settings.get<string>("string2")) === null) {
					await ctx.settings.set("string2", "");
				}
				if ((await ctx.settings.get<boolean>("enabled")) === null) {
					await ctx.settings.set("enabled", false);
				}
			},
			"page:fragments": async (event, ctx) => {
				const string1 = (await ctx.settings.get<string>("string1")) ?? "100";
				const string2 = (await ctx.settings.get<string>("string2")) ?? "";
				const enabled = (await ctx.settings.get<boolean>("enabled")) ?? false;

				if (enabled) {
					return [
						{
							kind: "html",
							placement: "body:start",
							html: `<div>${string2}</div>`,
							key: `key_${string2}`,
						},
					];
				}
				return [
					{
						kind: "html",
						placement: "body:start",
						html: `<div>${string1}</div>`,
						key: `key_${string1}`,
					},
				];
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
