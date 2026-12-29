# Peaceful

An [Obsidian](https://obsidian.md) plugin for cleaning up the "conflicted copy" files that sync tools leave in your vault. It shows the conflicted copy and the original as a line diff, and you click the lines you want to change.

Peaceful finds files with "conflicted" in parentheses in their name, left by the [Obsidian Sync](https://obsidian.md/sync), e.g. `Shopping (Conflicted copy Laptop 202612181430).md`.

## How to use

<img width="1704" height="1080" alt="Resolving a conflicted copy line by line in Peaceful" src="https://github.com/user-attachments/assets/4aad5a93-e4b0-4bfe-84c2-c981b9ac58df" />

1. Open the command palette (`Ctrl/Cmd+P`) and run **Find conflicted files**.
2. Pick a conflicted file. The original is found automatically if it is in the same folder; otherwise you are asked to pick it.
3. Click lines to update the original. Each click is saved to the original immediately.
   - **Red** (only in the original): click to delete it.
   - **Green** (only in the conflicted copy): click to add it.
4. When you are done, delete the conflicted copy yourself.

## Installation

Install Peaceful from the [community repository](https://community.obsidian.md/plugins/homepage). This can be accessed from the `Community plugins` pane of Obsidian's settings.
