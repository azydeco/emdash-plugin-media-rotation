# @azydeco/emdash-plugin-media-rotation

A **native** [EmDash](https://github.com/emdash-cms/emdash) plugin that takes an image url or svg class and replaces it on the page with an image from an input url.

| Item | Value |
| --- | --- |
| Plugin id | `emdash-plugin-media-rotation` |
| Admin page | `/_emdash/admin/plugins/emdash-plugin-media-rotation/rules` |
| RulesPage component | `src/admin/index.tsx` |
| Back end routes and hooks | `src/index.ts` |
| Types | `src/types/index.ts` |
| Licence | MIT |

## Install

```sh
pnpm add @azydeco/emdash-plugin-media-rotation
```

## Configure Astro

Register it in `astro.config.mjs`, in `plugins: []` — **never** `sandboxed: []`:

```ts
import { examplePlugin } from "@azydeco/emdash-plugin-media-rotation";

export default defineConfig({
	integrations: [
		emdash({
			plugins: [examplePlugin()],
		}),
	],
});
```

## Using the plugin on Emdash

On your host's `/_emdash/admin` route, the plugin is listed on the sidebar as Media Rotation Rules. The route for the Media Rotation Rules page is `/_emdash/admin/plugins/emdash-plugin-media-rotation/rules`.

On the Media Rotation Rules page click on the **Add a new rule** button and a form will be displayed. The media replacement rule needs a date range From and To, a Target and a Replacement URL. There is a checkbox to enable the rule and another checkbox to have the rule repeat annually. The priority input determines which rule is used if there are two conflicting rules, with the higher numbered rule taking priority.

The Target and Replacement inputs can pick a URL directly from the Emdash Media Library by selecting Emdash Media Library from the dropdown menu and clicking on the Select image icon that appears to open the media picker. The Target can be an SVG if you select SVG Class from the dropdown menu and input a class on the svg component.

When you are done modifying your rules click on the save button at the top of the page.

With a Media Rotation Rule saved and enabled, when a page on your site is loaded any target URLs or SVG classes will be replaced with the URL provided as the replacement.

## Licence

Azydeco chooses the MIT license for this project to ensure that developers can feel they have access to the source code within their native Emdash deploys without a concern that they are expected to deliver access to the origins of this source within their own deploys. The freedoms of the MIT license both commercially and in terms of Source access are considered to be the best option for this project.