# Merge Conflicts Resolver

An [Obsidian](https://obsidian.md) plugin for cleaning up the "conflicted copy" files that sync tools leave in your vault. It shows the conflicted copy and the original as a line diff, and you click the lines you want to change.

```
Notes/Shopping.md                                        ← original
Notes/Shopping (Laptop's conflicted copy 2026-12-18).md  ← conflicted copy
```

## Usage

1. Open the command palette (`Ctrl/Cmd+P`) and run **Find conflicted files**.
2. Pick a conflicted file. The original is found automatically if it is in the same folder; otherwise you are asked to pick it.
3. Click lines to update the original:
   - **Red** (only in the original): click to delete it.
   - **Green** (only in the conflicted copy): click to add it.
4. When you are done, delete the conflicted copy yourself.

Each click is saved to the original right away, and there is no undo button. The conflicted copy is never changed.

## Supported file names

The plugin finds files with "conflicted" in brackets in their name, such as `Shopping (conflicted copy 2026-12-18).md`.

## Installation

Build the plugin from this folder:

```sh
npm install
npm run build
```

Copy it into your vault:

```sh
mkdir -p <vault>/.obsidian/plugins/merge-conflicts-resolver
cp main.js manifest.json styles.css <vault>/.obsidian/plugins/merge-conflicts-resolver/
```

Then enable **Merge Conflicts Resolver** in Settings → Community plugins. Requires Obsidian 1.4.0 or later.

## Development

`npm run build` type-checks the code and bundles `src/main.ts` into `main.js`. Copy the files again and reload Obsidian to see your changes.
