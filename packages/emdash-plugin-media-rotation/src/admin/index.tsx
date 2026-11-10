import type { PluginAdminExports } from "emdash";

export function RulesPage() {
	return (
		<section className="space-y-4">
			<h1 className="text-2xl font-semibold">Media Rotation Rules</h1>
			<div className="border p-4">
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
		</section>
	);
}

export const pages: PluginAdminExports["pages"] = {
	"/rules": RulesPage,
};
