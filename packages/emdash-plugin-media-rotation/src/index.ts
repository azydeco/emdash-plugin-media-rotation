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
		version: "0.2.1",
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
		version: "0.2.1",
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
			"page:fragments": async (_event, ctx) => {
				const now = new Date();
				const rules = (await ctx.settings.get<MediaRotationRule[]>("rules")) ?? [];
				const enabledRules = rules.filter((rule) => rule.enabled);
				if (enabledRules.length && enabledRules.length > 0) {
					const currentRules = enabledRules.filter((rule) => {
						if (rule.schedule.recurrence === "annual") {
							const nowWithoutYear = new Date(0, now.getMonth(), now.getDate());
							const startDate = new Date(rule.schedule.startDate);
							const startDateWithoutYear = new Date(0, startDate.getMonth(), startDate.getDate());
							const endDate = new Date(rule.schedule.endDate);
							const endDateWithoutYear = new Date(0, endDate.getMonth(), endDate.getDate());
							return nowWithoutYear >= startDateWithoutYear && nowWithoutYear <= endDateWithoutYear;
						} else {
							const startDate = new Date(rule.schedule.startDate);
							const endDate = new Date(rule.schedule.endDate);
							return now >= startDate && now <= endDate;
						}
					});
					if (currentRules.length && currentRules.length > 0) {
						const sortedRules = currentRules.sort((a, b) => {
							const higherPriorityRule = determinePriority(a, b);
							return higherPriorityRule === a ? -1 : 1;
						});

						const targets: string[] = [];
						const targetClasses: string[] = [];
						const replacements: string[] = [];

						sortedRules.forEach((e) => {
							targets.push(e.targetMedia.url);
							targetClasses.push(e.targetMedia.className ?? "");
							replacements.push(e.replacementMedia.url);
						});

						const replaceCode = `function () {
							const targetList = ${JSON.stringify(targets)};
							const targetClassList = ${JSON.stringify(targetClasses)};
							const replacementList = ${JSON.stringify(replacements)};

							const findElements = () => {
								const elements = window.document.querySelectorAll("img, svg");

								console.log(targetList);
								console.log(replacementList);
								console.log(elements);

								const normalizeUrl = (url) => {
									try {
										return decodeURIComponent(url);
									} catch {
										return url;
									}
								};

								elements.forEach((element) => {
									const src = normalizeUrl(element.src);
									const srcset = normalizeUrl(element.srcset);
									const targetIndex = targetList.findIndex((target) => {
										if (!target) return false;
										const normalizedTarget = normalizeUrl(target);
										return src.includes(normalizedTarget) || srcset.includes(normalizedTarget);
									});

									if (element instanceof HTMLImageElement && targetIndex > -1) {
										element.src = replacementList[targetIndex];
										element.srcset = replacementList[targetIndex];
									}
									if (element instanceof SVGElement) {
										const classIndex = targetClassList.findIndex(
											(targetClass) => targetClass && element.classList.contains(targetClass),
										);
										if (classIndex > -1) {
											const imgElement = document.createElement("img");
											imgElement.src = replacementList[classIndex];
											imgElement.className = element.getAttribute("class") ?? "";
											element.parentNode?.replaceChild(imgElement, element);
										}
									}
								});
							};

							if (window.document.readyState === "loading") {
								window.document.addEventListener("DOMContentLoaded", findElements, { once: true });
							} else {
								findElements();
							}
						}`;

						const stringCode = String(replaceCode);

						return [
							{
								kind: "inline-script",
								placement: "head",
								code: `(${stringCode})();`,
							},
						];
					}
				}

				return [
					{
						kind: "inline-script",
						placement: "head",
						code: `console.log("No enabled media rotation rules")`,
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
					const rules = (await ctx.settings.get<MediaRotationRule[]>("rules")) ?? [];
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
