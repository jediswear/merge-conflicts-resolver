import diffSequences from "@jest/diff-sequences";
import toLines from "./to-lines";

export type DiffPart = { type: "same" | "removed" | "added"; lines: string[] };

function diffLines(original: string, conflicted: string): DiffPart[] {
  const originalLines = toLines(original);
  const conflictedLines = toLines(conflicted);
  let originalPos = 0;
  let conflictedPos = 0;
  const diffParts: DiffPart[] = [];

  diffSequences(
    originalLines.length,
    conflictedLines.length,
    (i, j) => originalLines[i] === conflictedLines[j],
    (linesCount, originalStart, conflictedStart) => {
      if (originalPos < originalStart) {
        diffParts.push({
          type: "removed",
          lines: originalLines.slice(originalPos, originalStart),
        });
      }

      if (conflictedPos < conflictedStart) {
        diffParts.push({
          type: "added",
          lines: conflictedLines.slice(conflictedPos, conflictedStart),
        });
      }

      diffParts.push({
        type: "same",
        lines: originalLines.slice(originalStart, originalStart + linesCount),
      });

      originalPos = originalStart + linesCount;
      conflictedPos = conflictedStart + linesCount;
    },
  );

  if (originalPos < originalLines.length) {
    diffParts.push({
      type: "removed",
      lines: originalLines.slice(originalPos),
    });
  }

  if (conflictedPos < conflictedLines.length) {
    diffParts.push({
      type: "added",
      lines: conflictedLines.slice(conflictedPos),
    });
  }

  return diffParts;
}

export default diffLines;
