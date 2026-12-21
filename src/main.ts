import { App, Plugin, Notice, FuzzySuggestModal, TAbstractFile, TFile } from "obsidian";
import { DiffModal } from "./diff-modal";

// A file counts as conflicted if its name contains "conflicted" (any case)
const isConflicted = (file: TAbstractFile): file is TFile =>
  file instanceof TFile && /conflicted/i.test(file.name);

// "Shopping (Laptop's conflicted copy 2026-12-18)" -> "Shopping.md"
// Returns null if nothing could be stripped.
function guessOriginalName(file: TFile): string | null {
  const base = file.basename // name without extension
    .replace(/\s*\([^)]*conflicted[^)]*\)/i, "") // remove "(... conflicted ...)"
    .replace(/[\s._-]*conflicted.*$/i, "") // or "Shopping conflicted 2", "Shopping.conflicted"
    .trim();
  if (!base || base === file.basename) return null;
  return `${base}.${file.extension}`;
}

// Searchable list of files; calls onPick with the chosen one
class PickFileModal extends FuzzySuggestModal<TFile> {
  constructor(
    app: App,
    private files: TFile[],
    placeholder: string,
    private onPick: (file: TFile) => void,
  ) {
    super(app);
    this.setPlaceholder(placeholder);
  }

  getItems(): TFile[] {
    return this.files;
  } // what to show
  getItemText(file: TFile): string {
    return file.path;
  } // text used for display + fuzzy search
  onChooseItem(file: TFile) {
    this.onPick(file);
  } // user pressed Enter / clicked
}

export default class MergeConflictsResolverPlugin extends Plugin {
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
          this.findOriginal(file, (original) =>
            new DiffModal(this.app, original, file).open(),
          ),
        ).open();
      },
    });
  }

  // Finds the original next to the conflicted file; asks the user if it can't.
  findOriginal(conflicted: TFile, onFound: (original: TFile) => void) {
    const name = guessOriginalName(conflicted);
    if (name) {
      const folder = conflicted.parent?.path ?? "/"; // "/" for the vault root
      const path = folder === "/" ? name : `${folder}/${name}`;
      const original = this.app.vault.getAbstractFileByPath(path);
      if (original instanceof TFile) {
        onFound(original);
        return;
      }
    }

    const candidates = this.app.vault.getFiles().filter((f) => !isConflicted(f));
    new PickFileModal(this.app, candidates, "Original not found: pick it", onFound).open();
  }
}
