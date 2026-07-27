const { GoogleGenAI } = require("@google/genai");

// Gemini setup
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const compareItemsWithAI = async (lostItem, foundItem) => {
  try {
    const prompt = `
Compare these two lost and found item reports.

LOST ITEM:
Title: ${lostItem.title}
Description: ${lostItem.description}
Category: ${lostItem.category}
Location: ${lostItem.location}

FOUND ITEM:
Title: ${foundItem.title}
Description: ${foundItem.description}
Category: ${foundItem.category}
Location: ${foundItem.location}

Determine how likely they are to be the same physical item.

Return ONLY valid JSON:
{
  "semanticScore": 0,
  "reason": "short explanation"
}

semanticScore must be between 0 and 100.
`;

    const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
      contents: prompt,
    });

    let text = response.text;

    text = text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const analysis = JSON.parse(text);

    return {
      semanticScore: Math.max(
        0,
        Math.min(100, Number(analysis.semanticScore))
      ),
      reason: analysis.reason,
    };

  } catch (error) {
    console.error("AI Matching Error:", error.message);

    return {
      semanticScore: 0,
      reason: "AI analysis unavailable",
    };
  }
};

module.exports = {
  compareItemsWithAI,
};