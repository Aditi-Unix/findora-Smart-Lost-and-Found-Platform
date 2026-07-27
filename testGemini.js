require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");

// Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function testGemini() {
  try {
    // Check whether API key is loading
    console.log(
      "Gemini key loaded:",
      Boolean(process.env.GEMINI_API_KEY)
    );

    // Test Gemini
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: "Reply with only: FindOra AI working",
    });

    console.log("Gemini Response:", response.text);

  } catch (error) {
    console.error("Gemini Test Error:", error.message);
  }
}

testGemini();