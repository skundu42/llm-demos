export function softmax(logits, temperature) {
  const scaled = logits.map((value) => value / temperature);
  const peak = Math.max(...scaled);
  const exponents = scaled.map((value) => Math.exp(value - peak));
  const total = exponents.reduce((sum, value) => sum + value, 0);
  return exponents.map((value) => value / total);
}

export function nearest(points, selectedId, count = 3) {
  const selected = points.find((point) => point.id === selectedId);
  if (!selected) return [];
  return points
    .filter((point) => point.id !== selectedId)
    .map((point) => ({ ...point, distance: Math.hypot(point.x - selected.x, point.y - selected.y) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, count);
}

export function vectorAnalogy(points, positive, negative, addition) {
  const a = points.find((point) => point.id === positive);
  const b = points.find((point) => point.id === negative);
  const c = points.find((point) => point.id === addition);
  if (!a || !b || !c) return undefined;
  const result = { x: a.x - b.x + c.x, y: a.y - b.y + c.y };
  const match = points
    .filter((point) => ![positive, negative, addition].includes(point.id))
    .map((point) => ({ ...point, distance: Math.hypot(point.x - result.x, point.y - result.y) }))
    .sort((left, right) => left.distance - right.distance)[0];
  return { ...result, match };
}

export function pickByThreshold(probabilities, threshold) {
  let cumulative = 0;
  const index = probabilities.findIndex((probability) => (cumulative += probability) >= threshold);
  return index === -1 ? probabilities.length - 1 : index;
}

export function entropy(probabilities) {
  return -probabilities.reduce((sum, probability) => sum + (probability ? probability * Math.log2(probability) : 0), 0);
}

export function attentionWeights(index, length, head = "syntax") {
  const values = Array.from({ length }, (_, target) => 1 / (1 + Math.abs(index - target)));
  values[index] *= head === "local" ? 2.4 : 1.1;
  const links = head === "syntax" ? [1, 2, 1, 6, 6, 6, 5] : head === "long-range" ? [6, 5, 0, 0, 1, 2, 0] : [];
  const linkedTarget = length === 7 ? links[index] : undefined;
  if (linkedTarget !== undefined) values[linkedTarget] *= 3.6;
  const total = values.reduce((sum, value) => sum + value, 0);
  return values.map((value) => value / total);
}
