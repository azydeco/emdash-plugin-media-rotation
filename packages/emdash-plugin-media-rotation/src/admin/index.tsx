import { Select, Input, Checkbox, DatePicker, Button, InputArea } from "@cloudflare/kumo";
import { MediaPickerModal, type MediaItem } from "@emdash-cms/admin";
import { cn } from "cn";
import type { PluginAdminExports } from "emdash";
import { apiFetch } from "emdash/plugin-utils";
import { CircleCheck, CirclePause, Trash, Image } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";

import { MediaRotationRule, RecurrenceType } from "../types";

const sortOptions = { None: "none", Asc: "asc", Desc: "desc" } as const;
type SortOptions = (typeof sortOptions)[keyof typeof sortOptions];
type MediaField = "targetMedia" | "replacementMedia";

export function RulesPage() {
	const [rules, setRules] = useState<MediaRotationRule[]>([]);
	const [unsavedRules, setUnsavedRules] = useState<boolean>(false);
	const [sortDirection, setSortDirection] = useState<SortOptions>("none");
	const [pickerTarget, setPickerTarget] = useState<{
		ruleId: string;
		field: MediaField;
	} | null>(null);

	const load = useCallback(async () => {
		try {
			const response = await apiFetch(
				"/_emdash/api/plugins/emdash-plugin-media-rotation/get-rules",
			);
			if (response.ok) {
				const result = await response.json();
				const savedRules = result.data.savedRules;
				console.log(savedRules);
				setRules(savedRules);
			}
		} catch (e) {
			console.log(e);
		}
	}, []);

	useEffect(() => {
		void load();
	}, [load]);

	function addRule() {
		const newRule: MediaRotationRule = {
			id: crypto.randomUUID(),
			name: "New Rule",
			enabled: true,
			priority: 0,
			targetMedia: {
				url: "",
				className: "",
				type: "image",
				scope: "all",
				targetSelection: "url",
			},
			schedule: {
				startDate: new Date().toISOString(),
				endDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
				recurrence: "none",
				timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
			},
			replacementMedia: {
				url: "",
				replacementSelection: "url",
			},
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		};
		setRules([...(rules ?? []), newRule]);
		setUnsavedRules(true);
	}

	async function saveRules() {
		try {
			const response = await apiFetch(
				"/_emdash/api/plugins/emdash-plugin-media-rotation/save-rules",
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ rules }),
				},
			);
			if (response.ok) {
				console.log(await response.json());
				setUnsavedRules(false);
			}
		} catch (e) {
			console.log(e);
		}
	}

	function pickMedia(ruleId: string, field: MediaField) {
		setPickerTarget({ ruleId, field });
	}

	function selectMedia(item: MediaItem) {
		if (!pickerTarget) return;

		setRules((currentRules) =>
			currentRules.map((rule) => {
				if (rule.id !== pickerTarget.ruleId) return rule;

				return {
					...rule,
					[pickerTarget.field]: {
						...rule[pickerTarget.field],
						id: item.id,
						url: item.url,
					},
					updatedAt: new Date().toISOString(),
				};
			}),
		);
		setUnsavedRules(true);
		setPickerTarget(null);
	}

	return (
		<section className="space-y-4">
			<h1 className="text-2xl font-semibold">Media Rotation Rules</h1>
			<div className="flex gap-4 justify-between">
				<Button
					variant="primary"
					className="hover:cursor-pointer"
					onClick={() => {
						addRule();
					}}
				>
					Add a new rule
				</Button>
				<div className="flex gap-4">
					{unsavedRules && (
						<div className="flex items-center">Unsaved changes have been made to your rules</div>
					)}
					<Button
						variant="primary"
						disabled={!unsavedRules}
						className="hover:cursor-pointer"
						onClick={() => saveRules()}
					>
						Save
					</Button>
				</div>
			</div>
			<div className="flex gap-4">
				<span>Sort by priority</span>
				<select
					value={sortDirection}
					onChange={(e) => {
						if (e.target.value === sortOptions.Asc || e.target.value === sortOptions.Desc) {
							setSortDirection(e.target.value);
							const sortedRules = [...rules].sort((a, b) =>
								e.target.value === "asc" ? a.priority - b.priority : b.priority - a.priority,
							);
							setRules(sortedRules);
						}
					}}
				>
					<option value="none">None</option>
					<option value="asc">Ascending</option>
					<option value="desc">Descending</option>
				</select>
			</div>
			{rules &&
				rules.length > 0 &&
				rules.map((i) => (
					<React.Fragment key={i.id}>
						{i.targetMedia.url.length > 0 &&
							i.replacementMedia.url.length > 0 &&
							i.targetMedia.url === i.replacementMedia.url && (
								<div>Your target and replacement URLs are the same</div>
							)}
						<form>
							<div className="border flex w-full gap-4 p-4">
								<div className="flex flex-col w-1/4 gap-4">
									<div className="flex gap-4">
										<span className="flex items-center">Priority</span>
										<Input
											className="w-16"
											type="number"
											value={i.priority}
											onChange={(e) => {
												setUnsavedRules(true);
												const newRules = rules.map((rule) =>
													rule.id === i.id
														? {
																...rule,
																priority: e.target.valueAsNumber,
																updatedAt: new Date().toISOString(),
															}
														: rule,
												);
												setRules(newRules);
											}}
										/>
									</div>
									<div className="flex justify-center">
										{i.enabled && <CircleCheck className="w-24 h-24" />}
										{!i.enabled && <CirclePause className="w-24 h-24" />}
									</div>
									<div className="flex justify-center">
										{i.replacementMedia.url && i.replacementMedia.url.length > 0 && (
											<img
												src={i.replacementMedia.url}
												alt="Replacement preview"
												className="flex w-28 h-28"
											/>
										)}
									</div>
								</div>
								<div className="flex w-full flex-col gap-4">
									<div className="flex flex-col lg:flex-row  w-full justify-between gap-4">
										<div className="grid w-full grid-cols-1 lg:grid-cols-2 gap-4">
											{/* Date inputs */}
											<div className="flex gap-4">
												<span className="flex items-center">From</span>
												<input
													className="border px-2"
													type="datetime-local"
													value={new Date(i.schedule.startDate).toISOString().slice(0, 16)}
													onChange={(e) => {
														setUnsavedRules(true);
														const newRules = rules.map((rule) =>
															rule.id === i.id
																? {
																		...rule,
																		schedule: {
																			...rule.schedule,
																			startDate: new Date(e.target.value).toISOString(),
																		},
																		updatedAt: new Date().toISOString(),
																	}
																: rule,
														);
														setRules(newRules);
													}}
												/>
											</div>
											<div className="flex gap-4">
												<span className="flex items-center">To</span>
												<input
													className="border px-2"
													type="datetime-local"
													value={new Date(i.schedule.endDate).toISOString().slice(0, 16)}
													onChange={(e) => {
														setUnsavedRules(true);
														const newRules = rules.map((rule) =>
															rule.id === i.id
																? {
																		...rule,
																		schedule: {
																			...rule.schedule,
																			endDate: new Date(e.target.value).toISOString(),
																		},
																		updatedAt: new Date().toISOString(),
																	}
																: rule,
														);
														setRules(newRules);
													}}
												/>
											</div>
										</div>
										<div className="flex flex-col gap-4">
											<Checkbox
												label="Enabled"
												checked={i.enabled}
												onCheckedChange={(e) => {
													setUnsavedRules(true);
													const newRules = rules.map((rule) =>
														rule.id === i.id
															? {
																	...rule,
																	enabled: e.valueOf(),
																	updatedAt: new Date().toISOString(),
																}
															: rule,
													);
													setRules(newRules);
												}}
											/>
											<Checkbox
												label="Annual"
												checked={i.schedule.recurrence === "annual"}
												onCheckedChange={(e) => {
													const recurrenceType: RecurrenceType = e.valueOf() ? "annual" : "none";
													setUnsavedRules(true);
													const newRules = rules.map((rule) =>
														rule.id === i.id
															? {
																	...rule,
																	schedule: {
																		...rule.schedule,
																		recurrence: recurrenceType,
																	},
																	updatedAt: new Date().toISOString(),
																}
															: rule,
													);
													setRules(newRules);
												}}
											/>
										</div>
									</div>
									<div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
										{/* Emdash Media Library or site path/URL */}
										<span className="flex col-span-1 w-full gap-4">Target</span>
										<div className="flex col-span-2"></div>
										<Select
											className="w-50 col-span-1"
											value={i.targetMedia.targetSelection || "media"}
											onValueChange={(e) => {
												setUnsavedRules(true);
												const newRules = rules.map((rule) =>
													rule.id === i.id
														? {
																...rule,
																targetMedia: {
																	...rule.targetMedia,
																	targetSelection: e ?? undefined,
																},
																updatedAt: new Date().toISOString(),
															}
														: rule,
												);
												setRules(newRules);
											}}
											items={{ url: "URL", media: "Emdash Media Library", svgClass: "SVG Class" }}
										/>
										<div className="flex items-end col-span-2 w-full gap-4">
											{(i.targetMedia.targetSelection === "url" ||
												i.targetMedia.targetSelection === "media") && (
												<Input
													className="flex w-full"
													value={i.targetMedia.url}
													onChange={(e) => {
														setUnsavedRules(true);
														const newRules = rules.map((rule) =>
															rule.id === i.id
																? {
																		...rule,
																		targetMedia: {
																			...rule.targetMedia,
																			id: undefined,
																			url: e.target.value,
																		},
																		updatedAt: new Date().toISOString(),
																	}
																: rule,
														);
														setRules(newRules);
													}}
												/>
											)}
											{i.targetMedia.targetSelection === "media" && (
												<Button
													type="button"
													className="hover:cursor-pointer"
													onClick={() => {
														pickMedia(i.id, "targetMedia");
													}}
												>
													<Image />
												</Button>
											)}
											{i.targetMedia.targetSelection === "svgClass" && (
												<Input
													className="flex w-full"
													value={i.targetMedia.className}
													onChange={(e) => {
														setUnsavedRules(true);
														const newRules = rules.map((rule) =>
															rule.id === i.id
																? {
																		...rule,
																		targetMedia: {
																			...rule.targetMedia,
																			className: e.target.value,
																		},
																		updatedAt: new Date().toISOString(),
																	}
																: rule,
														);
														setRules(newRules);
													}}
												/>
											)}
										</div>
										<span className="flex col-span-1 w-full gap-4">Replacement</span>
										<div className="flex col-span-2"></div>
										<Select
											className="w-50 col-span-1"
											value={i.replacementMedia.replacementSelection || "media"}
											onValueChange={(e) => {
												setUnsavedRules(true);
												const newRules = rules.map((rule) =>
													rule.id === i.id
														? {
																...rule,
																replacementMedia: {
																	...rule.replacementMedia,
																	id: undefined,
																	replacementSelection: e ?? undefined,
																},
																updatedAt: new Date().toISOString(),
															}
														: rule,
												);
												setRules(newRules);
											}}
											items={{ url: "URL", media: "Emdash Media Library" }}
										/>
										<div className="flex col-span-2 w-full gap-4">
											{(i.replacementMedia.replacementSelection === "url" ||
												i.replacementMedia.replacementSelection === "media") && (
												<InputArea
													className="flex w-full"
													value={i.replacementMedia.url}
													onChange={(e) => {
														setUnsavedRules(true);
														const newRules = rules.map((rule) =>
															rule.id === i.id
																? {
																		...rule,
																		replacementMedia: {
																			...rule.replacementMedia,
																			id: undefined,
																			url: e.target.value,
																		},
																		updatedAt: new Date().toISOString(),
																	}
																: rule,
														);
														setRules(newRules);
													}}
												/>
											)}
											{i.replacementMedia.replacementSelection === "media" && (
												<Button
													type="button"
													className="hover:cursor-pointer"
													onClick={() => {
														pickMedia(i.id, "replacementMedia");
													}}
												>
													<Image />
												</Button>
											)}
										</div>
									</div>
									<div className="flex justify-end">
										<Trash
											className="hover:cursor-pointer"
											onClick={() => {
												setUnsavedRules(true);
												const newRules = rules.filter((rule) => rule.id !== i.id);
												setRules(newRules);
											}}
										/>
									</div>
								</div>
							</div>
						</form>
					</React.Fragment>
				))}
			<MediaPickerModal
				open={pickerTarget !== null}
				onOpenChange={(open) => {
					if (!open) setPickerTarget(null);
				}}
				onSelect={selectMedia}
				localOnly
				mimeTypeFilter={
					pickerTarget?.field === "targetMedia" &&
					rules.find((rule) => rule.id === pickerTarget.ruleId)?.targetMedia.type === "pdf"
						? "application/pdf"
						: "image/"
				}
			/>
		</section>
	);
}

export const pages: PluginAdminExports["pages"] = {
	"/rules": RulesPage,
};
