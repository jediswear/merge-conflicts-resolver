import { Plugin, Notice } from 'obsidian';

export default class ConflictDiffPlugin extends Plugin {
  // Called by Obsidian when the plugin is enabled
  onload() {
    new Notice('Conflict Diff loaded');
  }

  // Called when the plugin is disabled: clean up here
  onunload() {}
}
