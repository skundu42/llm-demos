export const DEMOS = [
  {
    prompt: "Explain why the sky changes color at sunset in two sentences.",
    response: "At sunset, sunlight travels through more of Earth’s atmosphere, scattering away most of the shorter blue wavelengths. The reds and oranges that remain travel more directly to your eyes, painting the sky in warmer colors.",
  },
  {
    prompt: "Write a tiny poem about a satellite that misses Earth.",
    response: "I circle the blue I cannot hold, counting cities as they glow. Earth turns softly beneath me—always home, never close.",
  },
  {
    prompt: "What is one surprising way fungi help forests communicate?",
    response: "Underground fungal networks connect tree roots and can move nutrients and chemical signals between plants. These partnerships help trees respond to stress across a forest.",
  },
];

export function getDemoChunks(prompt) {
  const response = DEMOS.find((demo) => demo.prompt === prompt)?.response ?? DEMOS[0].response;
  return response.match(/\s*\S+/g) ?? [];
}

export function traceTokens(tokens, inputCount, finished = false) {
  let cumulativeLogProbability = 0;
  return tokens.map((piece, index) => {
    const hash = [...piece].reduce((sum, character) => sum + character.codePointAt(0), 0);
    const probability = 0.24 + (hash % 51) / 100;
    cumulativeLogProbability += Math.log(probability);
    return {
      step: index + 1,
      piece,
      tokenId: 1000 + (hash * 97) % 31000,
      position: inputCount + index,
      logit: 1.8 + (hash % 37) / 10,
      probability,
      cumulativeLogProbability,
      decision: finished && index === tokens.length - 1 ? "end sequence" : "continue",
    };
  });
}
