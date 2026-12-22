function toLines(text: string): string[] {
  return text === "" ? [] : text.split("\n");
}

export default toLines;
