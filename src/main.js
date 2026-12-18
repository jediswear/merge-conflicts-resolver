import { Plugin, Notice, FuzzySuggestModal, TFile } from "obsidian";
import { diffLines } from "./diff.js";

// A file counts as conflicted if its name contains "conflicted" (any case)
const isConflicted = (file) =>
  file instanceof TFile && /conflicted/i.test(file.name);

// "Shopping (Laptop's conflicted copy 2026-12-18)" -> "Shopping.md"
// Returns null if nothing could be stripped.
function guessOriginalName(file) {
  const base = file.basename // name without extension
    .replace(/\s*\([^)]*conflicted[^)]*\)/i, "") // remove "(... conflicted ...)"
    .replace(/[\s._-]*conflicted.*$/i, "") // or "Shopping conflicted 2", "Shopping.conflicted"
    .trim();
  if (!base || base === file.basename) return null;
  return `${base}.${file.extension}`;
}

// Searchable list of files; calls onPick with the chosen one
class PickFileModal extends FuzzySuggestModal {
  constructor(app, files, placeholder, onPick) {
    super(app);
    this.files = files;
    this.onPick = onPick;
    this.setPlaceholder(placeholder);
  }

  getItems() {
    return this.files;
  } // what to show
  getItemText(file) {
    return file.path;
  } // text used for display + fuzzy search
  onChooseItem(file) {
    this.onPick(file);
  } // user pressed Enter / clicked
}

export default class ConflictDiffPlugin extends Plugin {
  onload() {
    this.addCommand({
      id: "find-conflicted",
      name: "Find conflicted files",
      callback: () => {
        const files = this.app.vault.getFiles().filter(isConflicted);
        if (files.length === 0) {
          new Notice("No conflicted files found");
          return;
        }
        new PickFileModal(this.app, files, "Pick a conflicted file", (file) =>
          this.findOriginal(file, async (original) => {
            const parts = diffLines(
              await this.app.vault.read(original),
              await this.app.vault.read(file),
            );
            const count = (type) =>
              parts.filter((p) => p.type === type).reduce((n, p) => n + p.lines.length, 0);
            // placeholder until step 6
            new Notice(`${original.path}: −${count("removed")} / +${count("added")} lines`);
          }),
        ).open();
      },
    });
  }

  // Finds the original next to the conflicted file; asks the user if it can't.
  findOriginal(conflicted, onFound) {
    const name = guessOriginalName(conflicted);
    if (name) {
      const folder = conflicted.parent.path; // "/" for the vault root
      const path = folder === "/" ? name : `${folder}/${name}`;
      const original = this.app.vault.getAbstractFileByPath(path);
      if (original instanceof TFile) return onFound(original);
    }

    const candidates = this.app.vault.getFiles().filter((f) => !isConflicted(f));
    new PickFileModal(this.app, candidates, "Original not found: pick it", onFound).open();
  }
}
