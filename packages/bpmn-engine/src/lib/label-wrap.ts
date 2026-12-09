const CHAR_WIDTH = 12 * 0.58;

/**
 * Wraps a label to at most `maxLines` lines (default three) of the given
 * width, with an ellipsis past that. Explicit line breaks (`\n`) are kept.
 */
export function wrapBpmnLabel(
  text: string,
  maxWidth: number,
  maxLines = 3,
): string[] {
  const trimmed = text.trim();
  if (trimmed === '') {
    return [];
  }
  const limit = Math.max(1, Math.floor(maxLines));
  const maxChars = Math.max(4, Math.floor(maxWidth / CHAR_WIDTH));
  const lines: string[] = [];
  let line = '';
  let truncated = false;
  const paragraphs = trimmed.split(/\r?\n/);
  outer: for (let p = 0; p < paragraphs.length; p++) {
    const words = paragraphs[p]
      .trim()
      .split(/\s+/)
      .filter((w) => w !== '');
    for (const word of words) {
      const candidate = line === '' ? word : `${line} ${word}`;
      if (candidate.length <= maxChars || line === '') {
        line = candidate;
        continue;
      }
      if (lines.length === limit - 1) {
        truncated = true;
        break outer;
      }
      lines.push(line);
      line = word;
    }
    if (p < paragraphs.length - 1) {
      if (lines.length === limit - 1) {
        truncated = true;
        break;
      }
      lines.push(line);
      line = '';
    }
  }
  if (line !== '' && lines.length < limit) {
    lines.push(line);
  }
  if (truncated) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = `${last.slice(0, Math.max(1, maxChars - 1))}…`;
  }
  return lines;
}
