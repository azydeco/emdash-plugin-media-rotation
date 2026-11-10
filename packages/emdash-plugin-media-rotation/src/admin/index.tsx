import type { PluginAdminExports } from "emdash";
import { apiFetch } from "emdash/plugin-utils";
import { useCallback, useEffect, useState } from "react";

import { MediaRotationRule } from "../types";

export function RulesPage() {
	const [rules, setRules] = useState<MediaRotationRule[]>([]);

	const load = useCallback(async () => {
		try {
			const response = await apiFetch(
				"/_emdash/api/plugins/emdash-plugin-media-rotation/get-rules",
			);
			if (response.ok) {
				const result = await response.json();
				const savedRules = result.data.savedRules;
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
			}
		} catch (e) {
			console.log(e);
		}
	}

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
			{rules &&
				rules.length > 0 &&
				rules.map((i) => (
					<div key={i.id} className="border flex gap-4 p-4">
						<div>Priority {i.priority}</div>
						<div className="flex flex-col gap-4">
							<div className="flex gap-4">
								{/* Date inputs */}
								<div>From</div>
								<input className="border" />
								<div>To</div>
								<input className="border" />
							</div>
							<div className="flex gap-4">
								<div>Target</div>
								{/* Emdash Media Library or site path/URL */}
								<input className="border" />
							</div>
							<div>Enabled</div>
						</div>
					</div>
				))}
		</section>
	);
}

export const pages: PluginAdminExports["pages"] = {
	"/rules": RulesPage,
};
