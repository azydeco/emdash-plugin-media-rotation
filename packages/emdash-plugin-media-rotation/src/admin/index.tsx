import type { PluginAdminExports } from "emdash";
import { useState } from "react";

import { Button } from "@/components/ui/button";

import { MediaRotationRule } from "../types";

export function RulesPage() {
	const [rules, setRules] = useState<MediaRotationRule[]>([]);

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

	return (
		<section className="space-y-4">
			<h1 className="text-2xl font-semibold">Media Rotation Rules</h1>
			<Button
				className="hover:cursor-pointer"
				onClick={() => {
					addRule();
				}}
			>
				Add a new rule
			</Button>
			{rules &&
				rules.length > 0 &&
				rules.map((i) => (
					<div key={i.id} className="border p-4">
						<div>Priority</div>
						<div>From</div>
						<input />
						<div>String to be searched for and replaced</div>
						<div>To</div>
						<input />
						<div>Target</div>
						<input />
						<div>Enabled</div>
					</div>
				))}
		</section>
	);
}

export const pages: PluginAdminExports["pages"] = {
	"/rules": RulesPage,
};
