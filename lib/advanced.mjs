export function demoTokenize(text) {
  return (text.match(/\s*[\p{L}\p{N}]+|\s*[^\s\p{L}\p{N}]/gu) ?? []).map((piece) => {
    const hash = [...piece].reduce((sum, character) => sum + character.codePointAt(0), 0);
    return { piece, id: 1000 + (hash * 97) % 31000, bytes: [...new TextEncoder().encode(piece)] };
  });
}

export function filterCandidates(candidates, topK, topP) {
  const ranked = [...candidates].sort((left, right) => right.probability - left.probability).slice(0, topK);
  let cumulative = 0;
  const kept = ranked.filter((candidate, index) => {
    const include = index === 0 || cumulative < topP;
    cumulative += candidate.probability;
    return include;
  });
  const total = kept.reduce((sum, candidate) => sum + candidate.probability, 0);
  return kept.map((candidate) => ({ ...candidate, normalized: candidate.probability / total }));
}

export function attentionWork(tokens, cached) {
  return cached ? tokens : (tokens * (tokens + 1)) / 2;
}

export function quantize(values, bits) {
  if (bits >= 16) return [...values];
  const levels = 2 ** bits - 1;
  const min = Math.min(...values);
  const max = Math.max(...values);
  return values.map((value) => min + Math.round(((value - min) / (max - min)) * levels) * ((max - min) / levels));
}

export function trainingLoss(epoch) {
  return 1.72 * Math.exp(-epoch * 0.31) + 0.11;
}
