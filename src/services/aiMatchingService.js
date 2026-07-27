const { GoogleGenAI } = require("@google/genai");

// Gemini setup
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// Delay helper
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

  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      console.log(`AI Matching attempt ${attempt}/${maxAttempts}`);

      const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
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

      console.log(
        `AI Matching successful. Score: ${semanticScore}`
      );

      return {
        semanticScore,
        reason: analysis.reason,
      };

    } catch (error) {
      console.error(
        `AI Matching attempt ${attempt} failed:`,
        error.message
      );

      // ---------------------------
      // 429 - Quota / Rate Limit
      // ---------------------------

      const isQuotaError =
        error.status === 429 ||
        error.message?.includes("429") ||
        error.message?.includes("RESOURCE_EXHAUSTED") ||
        error.message?.includes("quota");

      if (isQuotaError) {
        console.error(
          "Gemini quota/rate limit reached. Skipping retries."
        );

        return {
          semanticScore: 0,
          reason: "AI analysis temporarily unavailable due to API quota",
        };
      }

      // ---------------------------
      // 503 - Temporary overload
      // ---------------------------

      const isServiceUnavailable =
        error.status === 503 ||
        error.message?.includes("503") ||
        error.message?.includes("UNAVAILABLE") ||
        error.message?.includes("high demand");

      if (isServiceUnavailable) {
        // Last attempt
        if (attempt === maxAttempts) {
          console.error(
            "Gemini unavailable after all retry attempts."
          );

          return {
            semanticScore: 0,
            reason: "AI analysis temporarily unavailable",
          };
        }

        // Exponential backoff
        // Attempt 1 → wait 2 seconds
        // Attempt 2 → wait 4 seconds
        const delay = 2000 * Math.pow(2, attempt - 1);

        console.log(
          `Gemini temporarily unavailable. Retrying in ${
            delay / 1000
          } seconds...`
        );

        await sleep(delay);

        continue;
      }

      // ---------------------------
      // Other errors
      // ---------------------------

      console.error(
        "Non-retryable Gemini error. Using fallback."
      );

      return {
        semanticScore: 0,
        reason: "AI analysis unavailable",
      };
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