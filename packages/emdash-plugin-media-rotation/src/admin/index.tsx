import type { PluginAdminExports } from "emdash";
import { apiFetch } from "emdash/plugin-utils";
import { useCallback, useEffect, useState } from "react";

import { MediaRotationRule } from "../types";

type sortOptions = "asc" | "desc" | "none";

export function RulesPage() {
	const [rules, setRules] = useState<MediaRotationRule[]>([]);
	const [unsavedRules, setUnsavedRules] = useState<boolean>(false);
	const [sortDirection, setSortDirection] = useState<sortOptions>("none");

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
				type: "image",
				scope: "all",
			},
			schedule: {
				startDate: new Date().toISOString(),
				endDate: new Date().toISOString(),
				recurrence: "none",
				timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
			},
			replacementMedia: {
				url: "",
			},
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
		};
		setRules([...(rules ?? []), newRule]);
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

	function pickMedia() {}

	return (
		<section className="space-y-4">
			<h1 className="text-2xl font-semibold">Media Rotation Rules</h1>
			<div className="flex gap-4">
				<button
					className="hover:cursor-pointer"
					onClick={() => {
						addRule();
					}}
				>
					Add a new rule
				</button>
				<button className="hover:cursor-pointer" onClick={() => saveRules()}>
					Save
				</button>
			</div>
			{unsavedRules && <div>Unsaved changes have been made to your rules</div>}
			<div className="flex gap-4">
				<div>Sort by priority</div>
				<select
					value={sortDirection}
					onChange={(e) => {
						if (
							e.target.value === "asc" ||
							e.target.value === "desc" ||
							e.target.value === "none"
						) {
							setSortDirection(e.target.value);
							if (
								typeof e.target.value === "string" ||
								e.target.value === "asc" ||
								e.target.value === "desc"
							) {
								const sortedRules = [...rules].sort((a, b) =>
									e.target.value === "asc" ? a.priority - b.priority : b.priority - a.priority,
								);
								setRules(sortedRules);
							}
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
					<>
						{i.targetMedia.url.length > 0 &&
							i.replacementMedia.url.length > 0 &&
							i.targetMedia.url === i.replacementMedia.url && (
								<div>Your target and replacement URLs are the same</div>
							)}
						<form key={i.id}>
							<div className="border flex gap-4 p-4">
								<div className="flex flex-col gap-4">
									<div>Priority</div>
									<input
										className="border"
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
								<div className="flex flex-col gap-4">
									<div className="flex gap-4">
										{/* Date inputs */}
										<div>From</div>
										<input
											className="border"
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
										<div>To</div>
										<input
											className="border"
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
									<div className="flex gap-4">
										<div>Target</div>
										{/* Emdash Media Library or site path/URL */}
										<input
											className="border"
											defaultValue={i.targetMedia.url}
											onChange={(e) => {
												setUnsavedRules(true);
												const newRules = rules.map((rule) =>
													rule.id === i.id
														? {
																...rule,
																targetMedia: {
																	...rule.targetMedia,
																	url: e.target.value,
																},
																updatedAt: new Date().toISOString(),
															}
														: rule,
												);
												setRules(newRules);
											}}
										/>
										<button
											className="hover:cursor-pointer"
											onClick={() => {
												pickMedia();
											}}
										>
											Pick from media library
										</button>
									</div>
									<div className="flex gap-4">
										<div>Replacement URL</div>
										<input
											className="border"
											defaultValue={i.replacementMedia.url}
											onChange={(e) => {
												setUnsavedRules(true);
												const newRules = rules.map((rule) =>
													rule.id === i.id
														? {
																...rule,
																replacementMedia: {
																	...rule.replacementMedia,
																	url: e.target.value,
																},
																updatedAt: new Date().toISOString(),
															}
														: rule,
												);
												setRules(newRules);
											}}
										/>
										<button
											className="hover:cursor-pointer"
											onClick={() => {
												pickMedia();
											}}
										>
											Pick from media library
										</button>
									</div>
									<div className="flex gap-4">
										<div>Enabled</div>
										<input
											type="checkbox"
											checked={i.enabled}
											onChange={(e) => {
												setUnsavedRules(true);
												const newRules = rules.map((rule) =>
													rule.id === i.id
														? {
																...rule,
																enabled: e.target.checked,
																updatedAt: new Date().toISOString(),
															}
														: rule,
												);
												setRules(newRules);
											}}
										/>
									</div>
									<div className="flex gap-4">
										<button
											className="hover:cursor-pointer"
											onClick={() => {
												setUnsavedRules(true);
												const newRules = rules.filter((rule) => rule.id !== i.id);
												setRules(newRules);
											}}
										>
											Remove Rule
										</button>
									</div>
								</div>
							</div>
						</form>
					</>
				))}
		</section>
	);
}

export const pages: PluginAdminExports["pages"] = {
	"/rules": RulesPage,
};
