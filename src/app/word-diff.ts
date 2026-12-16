export function diffWords(original: string, suggested: string): { text: string; changed: boolean }[] {
  const originalWords: string[] = original.match(/\S+/g) ?? [];
  const suggestedWords = Array.from(suggested.matchAll(/\S+/g));

  // Each entry is the longest common subsequence length for the two suffixes.
  const lengths = Array.from({ length: originalWords.length + 1 },
    () => new Uint32Array(suggestedWords.length + 1));
  for (let i = originalWords.length - 1; i >= 0; i--) {
    for (let j = suggestedWords.length - 1; j >= 0; j--) {
      lengths[i][j] = originalWords[i] === suggestedWords[j][0]
        ? 1 + lengths[i + 1][j + 1]
        : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
    }
  }

  const kept = new Array<boolean>(suggestedWords.length).fill(false);
  let originalStart = 0;
  for (const [j, [word]] of suggestedWords.entries()) {
    // The first equal original word leaves the most room for later matches.
    const match = originalWords.indexOf(word, originalStart);
    if (match !== -1 && 1 + lengths[match + 1][j + 1] === lengths[originalStart][j]) {
      kept[j] = true;
      originalStart = match + 1;
    }
  }

  const parts: { text: string; changed: boolean }[] = [];
  let cursor = 0;
  for (let i = 0; i < suggestedWords.length; i++) {
    if (kept[i]) continue;

    const start = suggestedWords[i].index;
    while (i + 1 < suggestedWords.length && !kept[i + 1]) i++;
    const lastWord = suggestedWords[i];
    const end = lastWord.index + lastWord[0].length;

    if (cursor < start) parts.push({ text: suggested.slice(cursor, start), changed: false });
    parts.push({ text: suggested.slice(start, end), changed: true });
    cursor = end;
  }
  if (cursor < suggested.length) parts.push({ text: suggested.slice(cursor), changed: false });
  return parts;
}
