# emdash-plugin-media-rotation

A pnpm workspace containing four packages:

- **[`hosts/web-cloudflare`](hosts/web-cloudflare/README.md)** — The Emdash template site that is run locally for testing the plugin.
- **[`hosts/web-node`](hosts/web-node/README.md)** — The same Emdash template site on the Node adapter.
- **[`packages/emdash-plugin-media-rotation`](packages/emdash-plugin-media-rotation/README.md)** - @azydeco/emdash-plugin-media-rotation, the native emdash plugin developed in this repository.
- **[`packages/emdash-plugin-media-rotation-listing`](packages/emdash-plugin-media-rotation-listing/README.md)** - @azydeco/emdash-plugin-media-rotation-listing, the sandboxed emdash plugin that exists to give the native plugin a listing in the Emdash Plugin Registry.

## Requirements

- **pnpm** - <https://pnpm.io/installation>

## Setup

```sh
pnpm i
pnpm build
```

Install the project's dependencies then run the build script, which builds the test sites and builds the plugins to the dist folder.

## See the plugins working

```sh
pnpm dev
```

Run the local development servers for the plugins and the hosts and wait for them to start in the terminal.

In a browser go to <http://127.0.0.1:4321/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin> to open the Emdash admin UI.

From the page find the plugins tab on the sidebar and open it, or go directly to <http://localhost:4321/_emdash/admin/plugins-manager>.

If emdash-plugin-media-rotation and emdash-plugin-media-rotation-listing are listed on the page they are working.

## Commands

| Command       | Does                                                                          |
| ------------- | ----------------------------------------------------------------------------- |
| `pnpm dev`    | Starts all of the packages and hosts development servers on locahost.         |
| `pnpm build`  | Builds each workspace package that has a `build` script in its package.json.  |
| `pnpm test`   | Runs test scripts in each workspace package that has them.                    |
| `pnpm format` | Formats the workspace with oxfmt and prettier.                                |