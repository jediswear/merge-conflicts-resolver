import { App, Modal, Notice, TFile } from "obsidian";
import { diffLines, applyLine, type Edit } from "./diff";

// Window showing a line diff between the original and the conflicted file.
// Clicking a red/green line applies it to the original, then the diff is redrawn.
export class DiffModal extends Modal {
  constructor(
    app: App,
    private original: TFile,
    private conflicted: TFile,
  ) {
    super(app);
  }

  // Called by Obsidian when the window opens
  async onOpen() {
    this.modalEl.addClass("conflict-diff-modal"); // hook for styles.css (wider window)
    this.titleEl.setText("Compare conflicted file");
    await this.render();
  }

  // Reads both files, computes the diff and (re)draws the window content
  async render() {
    const { contentEl } = this;
    const scrollTop = contentEl.querySelector(".conflict-diff")?.scrollTop ?? 0;

    const [originalText, conflictedText] = await Promise.all([
      this.app.vault.read(this.original),
      this.app.vault.read(this.conflicted),
    ]);
    contentEl.empty();

    // Legend: which colour is which file
    const legend = contentEl.createDiv({ cls: "conflict-diff-legend" });
    legend.createSpan({ cls: "cd-removed", text: this.original.path });
    legend.createSpan({ cls: "cd-added", text: this.conflicted.path });

    const parts = diffLines(originalText, conflictedText);
    if (parts.every((p) => p.type === "same")) {
      contentEl.createEl("p", { text: "Files are identical." });
      return;
    }

    contentEl.createEl("p", {
      cls: "conflict-diff-hint",
      text: "Click a red line to delete it from the original, a green line to add it to the original.",
    });

    // One row per line: [line no] [text]
    // Numbers and the −/+ sign (CSS ::before) can't be selected, so copying gets only the text
    const pre = contentEl.createEl("pre", { cls: "conflict-diff" });
    let originalNo = 0; // advances on lines that exist in the original (same, removed)
    let conflictedNo = 0; // advances on lines that exist in the conflicted copy (same, added)
    for (const part of parts) {
      for (const line of part.lines) {
        if (part.type !== "added") originalNo++;
        if (part.type !== "removed") conflictedNo++;
        const row = pre.createDiv({ cls: `cd-line cd-${part.type}` });
        // One number column: added lines show their number in the conflicted copy,
        // all other lines their number in the original
        row.createSpan({ cls: "cd-num", text: String(part.type === "added" ? conflictedNo : originalNo) });
        row.createSpan({ cls: "cd-text", text: line });

        if (part.type === "same") continue;
        // Where the edit goes in the original (0-based):
        //   removed: this line itself (originalNo already counts it)
        //   added:   right after the original lines seen so far
        const edit: Edit =
          part.type === "removed"
            ? { type: "removed", index: originalNo - 1 }
            : { type: "added", index: originalNo, line };
        row.addClass("cd-clickable");
        row.addEventListener("click", () => this.apply(edit, originalText));
      }
    }
    pre.scrollTop = scrollTop; // keep your place after redrawing
  }

  // Writes one line change into the original, then redraws the diff
  async apply(edit: Edit, diffedText: string) {
    if (window.getSelection()?.toString()) return; // user was selecting text, not clicking

    let changed = true;
    await this.app.vault.process(this.original, (current) => {
      // The file changed since the diff was drawn: positions may be wrong, so don't edit
      if (current !== diffedText) {
        changed = false;
        return current;
      }
      return applyLine(current, edit);
    });
    if (!changed) new Notice("Original changed on disk. Diff refreshed, click again.");
    await this.render();
  }

  // Called when the window closes: remove what render created
  onClose() {
    this.contentEl.empty();
  }
}
