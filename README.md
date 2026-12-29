# Peaceful

An [Obsidian](https://obsidian.md) plugin for cleaning up the "conflicted copy" files that sync tools leave in your vault. It shows the conflicted copy and the original as a line diff, and you click the lines you want to change.

## Usage
<img width="1704" height="1080" alt="screenrecording-2026-12-28_15-17-30-1080p" src="https://github.com/user-attachments/assets/4aad5a93-e4b0-4bfe-84c2-c981b9ac58df" />


1. Open the command palette (`Ctrl/Cmd+P`) and run **Find conflicted files**.
2. Pick a conflicted file. The original is found automatically if it is in the same folder; otherwise you are asked to pick it.
3. Click lines to update the original:
   - **Red** (only in the original): click to delete it.
   - **Green** (only in the conflicted copy): click to add it.
4. When you are done, delete the conflicted copy yourself.

## Installation

Build the plugin from this folder:

```sh
pnpm install
pnpm build
```

Copy it into your vault:

```sh
mkdir -p <vault>/.obsidian/plugins/peaceful
cp main.js manifest.json styles.css <vault>/.obsidian/plugins/peaceful/
```

Then enable **Peaceful** in Settings → Community plugins. Requires Obsidian 1.4.0 or later.

## Development

`pnpm build` type-checks the code and bundles `src/main.ts` into `main.js`. Copy the files again and reload Obsidian to see your changes.
