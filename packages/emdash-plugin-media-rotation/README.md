# @azydeco/emdash-plugin-media-rotation

A **native** [EmDash](https://github.com/emdash-cms/emdash) plugin that takes an image url or svg class and replaces it on the page with an image from an input url.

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

## Licence

Azydeco chooses the MIT license for this project to ensure that developers can feel they have access to the source code within their native Emdash deploys without a concern that they are expected to deliver access to the origins of this source within their own deploys. The freedoms of the MIT license both commercially and in terms of Source access are considered to be the best option for this project.