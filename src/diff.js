import diffSequences from "@jest/diff-sequences";

// Compares two texts line by line.
// Returns a list of parts, in order:
//   { type: "same",    lines: [...] }  in both files
//   { type: "removed", lines: [...] }  only in a (original)
//   { type: "added",   lines: [...] }  only in b (conflicted)
export function diffLines(a, b) {
  // An empty file has no lines ("".split gives [""], one empty line)
  const toLines = (text) => (text === "" ? [] : text.split("\n"));
  const aLines = toLines(a);
  const bLines = toLines(b);
  const parts = [];

  // How far we've consumed each file so far
  let aPos = 0;
  let bPos = 0;

  // Everything between the current position and the next common run is a difference
  const pushGap = (aEnd, bEnd) => {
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
