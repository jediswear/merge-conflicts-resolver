import { Plugin, Notice, FuzzySuggestModal, TFile } from "obsidian";

// A file counts as conflicted if its name contains "conflicted" (any case)
const isConflicted = (file) =>
  file instanceof TFile && /conflicted/i.test(file.name);

// Searchable list of files; calls onPick with the chosen one
class PickFileModal extends FuzzySuggestModal {
  constructor(app, files, onPick) {
    super(app);
    this.files = files;
    this.onPick = onPick;
    this.setPlaceholder("Pick a conflicted file");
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

class ConflictDiffPlugin extends Plugin {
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
        new PickFileModal(this.app, files, (file) => {
          new Notice(`Picked: ${file.path}`); // placeholder until step 4
        }).open();
      },
    });
  }
}

export default ConflictDiffPlugin;