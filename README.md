# Prime Time MD Wix source

This repository holds Velo code for the production Wix site `69a6da57-1739-477c-bb0b-97d76c233e34`. It is not a saved copy of the Wix page design. The currently open Wix editor, its draft, a hosted embed, Preview, and the published site are separate states.

## Release workflow

1. Change the owning embed or Velo source. Keep a distinct preview deployment for an embed that is already used by the live site; deploying to its production URL may update the live embed immediately.
2. Inspect the change in Ryan's **currently open** Wix editor. Confirm the site ID, page, component, iframe URL, and current draft before previewing. Check the real desktop and mobile layouts and click the affected actions.
3. Wait for Ryan's approval of that exact preview. Then publish from that same verified editor when a Wix publish is required, and read back the live page and action destinations.

Another editor or local Wix editor may be used to practice design in an isolated draft. It is never the release editor or evidence of the current production draft. Do not restore an older site version or use `wix dev` or Wix CLI publish as a live release path. A Git push updates the connected code source; it is not evidence that the site design was published. Do not publish the Wix site while only an embed source update is requested.

The project release contract is in `../AGENTS.md` and the current source coordinates are in `../continuity.json`.
