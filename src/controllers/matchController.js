const Item = require("../models/Item");

const {
  calculateMatchScore,
} = require("../services/matchingService");

const {
  compareItemsWithAI,
} = require("../services/aiMatchingService");


// Find possible matches
const findMatches = async (req, res) => {
  try {
    const item = await Item.findById(req.params.itemId);

    if (!item) {
      return res.status(404).json({
        message: "Item not found",
      });
    }

    // Find opposite type
    const oppositeType =
      item.type === "lost" ? "found" : "lost";

    const possibleItems = await Item.find({
      type: oppositeType,
      status: "open",
    });

    const matches = [];

    // AI call async hai, isliye for...of use kar rahe hain
    for (const possibleItem of possibleItems) {

      // 1. Rule-based score
      const ruleScore = calculateMatchScore(
        item,
        possibleItem
      );

      // 2. AI semantic analysis
      const aiResult = await compareItemsWithAI(
        item,
        possibleItem
      );

      const aiScore = aiResult.semanticScore;

      // 3. Combine both scores
      const finalScore = Math.round(
        ruleScore * 0.6 + aiScore * 0.4
      );

      // 4. Confidence
      let confidence;

      if (finalScore >= 75) {
        confidence = "high";
      } else if (finalScore >= 50) {
        confidence = "medium";
      } else {
        confidence = "low";
      }

      matches.push({
        item: possibleItem,

        ruleScore,
        aiScore,

        matchScore: finalScore,
        confidence,

        aiReason: aiResult.reason,
      });
    }

    // Best matches first
    matches.sort(
      (a, b) => b.matchScore - a.matchScore
    );

    return res.status(200).json({
      sourceItem: item,
      totalMatches: matches.length,
      matches,
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  findMatches,
};