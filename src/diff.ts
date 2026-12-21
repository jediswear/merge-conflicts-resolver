import diffSequences from "@jest/diff-sequences";

export type Part = { type: "same" | "removed" | "added"; lines: string[] };
export type Edit =
  | { type: "removed"; index: number }
  | { type: "added"; index: number; line: string };

// An empty file has no lines ("".split gives [""], one empty line)
export const toLines = (text: string): string[] => (text === "" ? [] : text.split("\n"));

// Compares two texts line by line.
// Returns a list of parts, in order:
//   { type: "same",    lines: [...] }  in both files
//   { type: "removed", lines: [...] }  only in a (original)
//   { type: "added",   lines: [...] }  only in b (conflicted)
export function diffLines(a: string, b: string): Part[] {
  const aLines = toLines(a);
  const bLines = toLines(b);
  const parts: Part[] = [];

  // How far we've consumed each file so far
  let aPos = 0;
  let bPos = 0;

  // Everything between the current position and the next common run is a difference
  const pushGap = (aEnd: number, bEnd: number) => {
    if (aPos < aEnd) parts.push({ type: "removed", lines: aLines.slice(aPos, aEnd) });
    if (bPos < bEnd) parts.push({ type: "added", lines: bLines.slice(bPos, bEnd) });
  };

  diffSequences(
    aLines.length,
    bLines.length,
    // isCommon: are line i of a and line j of b equal?
    (i, j) => aLines[i] === bLines[j],
    // foundSubsequence: called for each run of `count` equal lines, starting at aStart / bStart
    (count, aStart, bStart) => {
      pushGap(aStart, bStart);
      parts.push({ type: "same", lines: aLines.slice(aStart, aStart + count) });
      aPos = aStart + count;
      bPos = bStart + count;
    },
  );

  pushGap(aLines.length, bLines.length); // differences after the last common run
  return parts;
}

// Applies one clicked diff line to the original text and returns the new text.
//   { type: "removed", index }        delete line `index` of the original
//   { type: "added", index, line }    insert `line` before line `index` of the original
export function applyLine(originalText: string, edit: Edit): string {
  const lines = toLines(originalText);
  if (edit.type === "removed") lines.splice(edit.index, 1);
  else lines.splice(edit.index, 0, edit.line);
  return lines.join("\n");
}
