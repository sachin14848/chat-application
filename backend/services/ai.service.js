
// services/gemini.service.js

const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL = "gemini-3.1-flash-lite";

const getContent = async (content) => {
  const interaction = await ai.interactions.create({
    model: MODEL,
    input: content,
  });

  return interaction.output_text;
};

const getJsonContent = async (content) => {
  const response = await getContent(content);

  const cleanedResponse = response
    .replace(/^```json\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  return JSON.parse(cleanedResponse);
};

module.exports = {
  getContent,
  getJsonContent,
};
