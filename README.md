# KS Waveform Community

A sidebar card for members of the KS Waveform Player community on Buzz Desktop. It appears when you connect to `kswave.communities.buzz.xyz`. Install it on each device where you want the shortcuts.

[![Add to Buzz](add-to-buzz.svg)](https://potseeslc.github.io/buzz-ks-waveform/)

Open the button on a computer with Buzz installed, allow the browser to open Buzz, and review the plugin before installing. To install manually, select **Settings → Plugins → Manage plugins → Add** and use the Git source below, or download the repository and browse to the extracted repository folder.

- Repository: `https://github.com/potseeslc/buzz-ks-waveform`
- Branch: `main`


[Join the community](https://github.com/potseeslc/ks-waveform-player#community-support). Open **More channels** for discussion and testing forums. Use **Troubleshoot** for a flat timeline, an empty queue, missing controls, or layout gaps. The suggestions come from the [player guide](https://github.com/potseeslc/ks-waveform-player#if-something-looks-wrong).

The plugin checks your active community and viewer to open channels in the right account. It makes no direct network requests, reads no messages, and saves no preferences. The embedded PNG is a copy of [the player icon](docs/icon.png). Buzz plugins run inside the app, so review the [source](plugin.js) before installation.

## Development

No build step is required. Run `node --test tests/buzz.test.mjs` from the repository root.
