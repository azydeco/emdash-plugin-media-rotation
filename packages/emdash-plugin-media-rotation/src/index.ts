import { definePlugin } from "emdash";
import type { PluginDescriptor } from "emdash";

import { MediaRotationRule } from "./types";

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
		adminEntry: "@azydeco/emdash-plugin-media-rotation/admin",
		options,
	};
}

function determinePriority(rule1: MediaRotationRule, rule2: MediaRotationRule) {
	// When multiple rules overlap for the same target asset during a single execution window:
	// Priority Score: The rule with the highest numerical priority value is selected.
	// Specific Date Range: If priorities are identical, non-recurring (fixed date range) rules take precedence over annual recurring rules.
	// Creation Order: If priority and recurrence match, the most recently updated rule takes precedence.
	const priority1 = rule1.priority;
	const priority2 = rule2.priority;

	if (priority1 !== priority2) {
		const higherPriorityRule = priority1 > priority2 ? rule1 : rule2;
		return higherPriorityRule;
	}

	if (rule1.schedule.recurrence !== rule2.schedule.recurrence) {
		const nonRecurringRule = rule1.schedule.recurrence === "none" ? rule1 : rule2;
		return nonRecurringRule;
	}

	if (rule1.updatedAt !== rule2.updatedAt) {
		const moreRecentRule = new Date(rule1.updatedAt) > new Date(rule2.updatedAt) ? rule1 : rule2;
		return moreRecentRule;
	}

	return new Date(rule1.createdAt) > new Date(rule2.createdAt) ? rule1 : rule2;
}

export function createPlugin(_options: ExamplePluginOptions = {}) {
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
				const string1 = (await ctx.settings.get<string>("string1")) ?? "";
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
		routes: {
			"save-rules": {
				methods: ["POST"],
				request: { body: "json" },
				handler: async (ctx) => {
					if (ctx.input && ctx.input.rules) {
						const rules = ctx.input.rules;
						await ctx.settings.set("rules", ctx.input.rules);
						return { saved: rules };
					}
					return { saved: false };
				},
			},
			"get-rules": {
				methods: ["GET"],
				handler: async (ctx) => {
					const rules = (await ctx.settings.get("rules")) ?? [];
					return { savedRules: rules };
				},
			},
		},
		admin: {
			entry: "@azydeco/emdash-plugin-media-rotation/admin",
			pages: [{ path: "/rules", label: "Media Rotation Rules", icon: "image" }],
		},
	});
}

export default createPlugin;
