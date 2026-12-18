import { Modal } from "obsidian";
import { diffLines } from "./diff.js";

// Window showing a line diff between the original and the conflicted file
export class DiffModal extends Modal {
  constructor(app, original, conflicted) {
    super(app);
    this.original = original;
    this.conflicted = conflicted;
  }

  // Called by Obsidian when the window opens
  async onOpen() {
    const { contentEl, modalEl, titleEl } = this;
    modalEl.addClass("conflict-diff-modal"); // hook for styles.css (wider window)
    titleEl.setText("Compare conflicted file");

    const [originalText, conflictedText] = await Promise.all([
      this.app.vault.read(this.original),
      this.app.vault.read(this.conflicted),
    ]);

    // Legend: which colour is which file
    const legend = contentEl.createDiv({ cls: "conflict-diff-legend" });
    legend.createSpan({ cls: "cd-removed", text: `− ${this.original.path}` });
    legend.createSpan({ cls: "cd-added", text: `+ ${this.conflicted.path}` });

    const parts = diffLines(originalText, conflictedText);
    if (parts.every((p) => p.type === "same")) {
      contentEl.createEl("p", { text: "Files are identical." });
      return;
    }

    // One <div> per line, prefixed with −, + or a space
    const sign = { removed: "−", added: "+", same: " " };
    const pre = contentEl.createEl("pre", { cls: "conflict-diff" });
    for (const part of parts) {
      for (const line of part.lines) {
        pre.createDiv({ cls: `cd-line cd-${part.type}`, text: `${sign[part.type]} ${line}` });
      }
    }
  }

  // Called when the window closes: remove what onOpen created
  onClose() {
    this.contentEl.empty();
  }
}
