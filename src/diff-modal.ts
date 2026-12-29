import { App, Modal, Notice, TFile } from "obsidian";
import applyEdit, { Edit } from "./utils/apply-edit";
import diffLines, { DiffPart } from "./utils/diff";
import en from "./translations/en.json";

class DiffModal extends Modal {
  constructor(
    app: App,
    private original: TFile,
    private conflicted: TFile,
  ) {
    super(app);
  }

  async onOpen() {
    this.modalEl.addClass("conflict-diff-modal"); // hook for styles.css (wider window)
    this.titleEl.setText(en.compareTitle);
    await this.render();
  }

  async render() {
    const { contentEl } = this;
    const scrollTop = contentEl.querySelector(".conflict-diff")?.scrollTop ?? 0;

    const [originalText, conflictedText] = await Promise.all([
      this.app.vault.read(this.original),
      this.app.vault.read(this.conflicted),
    ]);

    contentEl.empty();
    this.renderLegend();

    const parts = diffLines(originalText, conflictedText);
    if (parts.every((p) => p.type === "same")) {
      contentEl.createEl("p", { text: en.filesIdentical });
      return;
    }

    contentEl.createEl("p", { cls: "conflict-diff-hint", text: en.diffHint });

    const diffEl = this.renderDiff(parts);
    diffEl.scrollTop = scrollTop; // keep your place after redrawing
  }

  renderLegend() {
    const legend = this.contentEl.createDiv({ cls: "conflict-diff-legend" });
    legend.createSpan({ cls: "cd-removed", text: this.original.path });
    legend.createSpan({ cls: "cd-added", text: this.conflicted.path });
  }

  renderDiff(parts: DiffPart[]): HTMLElement {
    const el = this.contentEl.createEl("pre", { cls: "conflict-diff" });
    let originalNo = 0;
    let conflictedNo = 0;

    for (const part of parts) {
      for (const line of part.lines) {
        if (part.type !== "added") {
          originalNo++;
        }

        if (part.type !== "removed") {
          conflictedNo++;
        }

        const row = el.createDiv({ cls: `cd-line cd-${part.type}` });
        row.createSpan({
          cls: "cd-num",
          text: String(part.type === "added" ? conflictedNo : originalNo),
        });
        row.createSpan({ cls: "cd-text", text: line });

        if (part.type === "same") {
          continue;
        }

        const edit: Edit =
          part.type === "removed"
            ? { type: "remove", index: originalNo - 1 }
            : { type: "add", index: originalNo, line };
        row.addClass("cd-clickable");
        row.addEventListener("click", () => {
          this.apply(edit).catch((_) => {
            new Notice(en.applyFailed);
          });
        });
      }
    }

    return el;
  }

  // writes one line change into the original, then redraws the diff
  async apply(edit: Edit) {
    if (window.getSelection()?.toString()) {
      return;
    }

    await this.app.vault.process(this.original, (current) => applyEdit(current, edit));

    await this.render();
  }

  onClose() {
    this.contentEl.empty();
  }
}

export default DiffModal;
