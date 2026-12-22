import toLines from "./to-lines";

export type Edit = { type: "remove"; index: number } | { type: "add"; index: number; line: string };

function applyEdit(text: string, edit: Edit): string {
  const lines = toLines(text);

  if (edit.type === "remove") {
    lines.splice(edit.index, 1);
  } else {
    lines.splice(edit.index, 0, edit.line);
  }

  return lines.join("\n");
}

export default applyEdit;
