const { GoogleGenAI } = require("@google/genai");

// Gemini setup
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Wait helper
const sleep = (ms) => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

const compareItemsWithAI = async (lostItem, foundItem) => {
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

  // Total 3 attempts
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(`AI Matching attempt ${attempt}/${maxAttempts}`);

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

      const semanticScore = Math.max(
        0,
        Math.min(100, Number(analysis.semanticScore))
      );

      console.log(`AI Matching successful. Score: ${semanticScore}`);

      return {
        semanticScore,
        reason: analysis.reason,
      };
    } catch (error) {
      console.error(
        `AI Matching attempt ${attempt} failed:`,
        error.message
      );

      // Detect temporary Gemini errors
      const isTemporaryError =
        error.status === 503 ||
        error.status === 429 ||
        error.message?.includes("503") ||
        error.message?.includes("UNAVAILABLE") ||
        error.message?.includes("high demand") ||
        error.message?.includes("429");

      // Don't retry non-temporary errors
      if (!isTemporaryError) {
        console.error("Non-retryable Gemini error.");

        return {
          semanticScore: 0,
          reason: "AI analysis unavailable",
        };
      }

      // Last attempt failed
      if (attempt === maxAttempts) {
        console.error("Gemini unavailable after all retry attempts.");

        return {
          semanticScore: 0,
          reason: "AI analysis temporarily unavailable",
        };
      }

      // 2 sec after attempt 1, 4 sec after attempt 2
      const delay = 2000 * Math.pow(2, attempt - 1);

      console.log(`Retrying Gemini in ${delay / 1000} seconds...`);

      await sleep(delay);
    }
  }

  return {
    semanticScore: 0,
    reason: "AI analysis unavailable",
  };
};

module.exports = {
  compareItemsWithAI,
};