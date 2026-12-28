export const PRIORITIES = ["Budget", "Balanced", "Strength"];

// how much each rating counts; "Balanced" keeps the server's own ranking
const WEIGHTS = {
  Budget: { affordability: 0.65, strength: 0.15, durability: 0.15, thermalEfficiency: 0.05 },
  Strength: { affordability: 0.05, strength: 0.65, durability: 0.25, thermalEfficiency: 0.05 },
};

const REASON = {
  Budget: "ranks first when low cost matters most",
  Strength: "ranks first when strength matters most",
};

export function applyPriority(recommendations = [], priority) {
  const weights = WEIGHTS[priority];
  if (!weights) return recommendations;

  return recommendations.map((entry) => {
    const ranked = (entry.rankedOptions || [])
      .map((m) => {
        // ratings run from 1 to 10, the score from 0 to 100
        const score = Object.entries(weights).reduce(
          (sum, [key, weight]) => sum + ((m[key] - 1) / 9) * weight * 100,
          0,
        );
        return { ...m, score: +score.toFixed(2) };
      })
      .sort((a, b) => b.score - a.score);

    if (!ranked.length) return entry;
    const [best, second] = ranked;
    const compare = second
      ? ` Next best is ${second.name} at ${second.costLabel}, strength ${second.strength}/10.`
      : "";
    return {
      ...entry,
      rankedOptions: ranked,
      topChoice: best.name,
      alternatives: ranked.slice(1, 3).map((m) => m.name),
      tradeoffInsight: `${best.name} ${REASON[priority]} (${best.costLabel}, strength ${best.strength}/10).${compare}`,
    };
  });
}