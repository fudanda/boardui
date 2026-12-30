export function addTags(previous: readonly string[], text: string, max = Infinity) {
  const next = [...previous];
  const seen = new Set(previous.map(tag => tag.trim().toLowerCase()));
  let duplicate = false;
  let overflow = false;
  for (const part of text.split(/[,，;；、\r\n\t]+/u)) {
    const tag = part.trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) duplicate = true;
    else if (next.length >= max) overflow = true;
    else {
      next.push(tag);
      seen.add(key);
    }
  }
  return { next, overflow, duplicate };
}
