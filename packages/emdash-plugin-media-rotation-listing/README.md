# Emdash Plugin Media Rotation (Registry listing)

The sandboxed **Listing plugin** that gives [Emdash Plugin Media Rotation](../emdash-plugin-media-rotation/) a presence in the [EmDash Registry](https://plugins.emdashcms.com). Emdash Plugin Media Rotation is a native plugin, and the Registry lists sandboxed plugins only.

It has no hooks, declares no capabilities, and shares no code, settings or storage with the native plugin.

This package is `private` and never published to npm. It reaches sites through the Registry only.

## Publish

The listing is published to the Registry with `emdash-plugin publish`. Follow the checklist in [docs/publishing-sandboxed.md](../../docs/publishing-sandboxed.md).

The listing's text lives in `emdash-plugin.jsonc` and `listing/*.md`; and its icon is `icon.png`.

## Versioning

The version in `package.json` is independent of the native plugin's and starts at 0.1.0. Bump it only when the listing or the Signpost page changes. Nothing in this package states the native plugin's version, so a native release never needs a listing release.

The manifest slug, `emdash-plugin-media-rotation-listing`, is permanent once published. Bump the version whenever `capabilities`, `allowedHosts` or `storage` change, because installed sites consented to the old trust contract.
