import { App, Plugin, Notice, FuzzySuggestModal, TFile } from "obsidian";
import DiffModal from "./diff-modal";
import en from "./translations/en.json";
import { complement, pipe, prop } from "ramda";

const isConflicted = (name: string) => /\([^)]*conflicted[^)]*\)/i.test(name);

// "Shopping (Laptop's conflicted copy 2026-12-18)" -> "Shopping.md"
function guessOriginalName(file: TFile): string {
  return file.name.replace(/\s*\([^)]*conflicted[^)]*\)/i, "");
}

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
  }
  getItemText(file: TFile): string {
    return file.path;
  }
  onChooseItem(file: TFile) {
    this.onPick(file);
  }
}

class MergeConflictsResolverPlugin extends Plugin {
  onload() {
    this.addCommand({
      id: "find-conflicted",
      name: en.findConflictedFiles,
      callback: () => {
        const conflictedFiles = this.app.vault.getFiles().filter(pipe(prop("name"), isConflicted));

        if (conflictedFiles.length === 0) {
          new Notice(en.noConflictedFiles);
          return;
        }

        new PickFileModal(this.app, conflictedFiles, en.pickConflictedFile, (file) =>
          this.findOriginal(file, (original) => new DiffModal(this.app, original, file).open()),
        ).open();
      },
    });
  }

  // finds the original next to the conflicted file; asks the user if it can't.
  findOriginal(conflicted: TFile, onFound: (original: TFile) => void) {
    const name = guessOriginalName(conflicted);
    const path = conflicted.path.slice(0, -conflicted.name.length) + name;
    const original = this.app.vault.getAbstractFileByPath(path);

    if (original instanceof TFile) {
      onFound(original);
      return;
    }

    const candidates = this.app.vault
      .getFiles()
      .filter(pipe(prop("name"), complement(isConflicted)));

    new PickFileModal(this.app, candidates, en.pickOriginal, onFound).open();
  }
}

export default MergeConflictsResolverPlugin;
