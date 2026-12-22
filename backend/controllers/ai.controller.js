
// controllers/ai.controller.js

const { getJsonContent } = require("../services/ai.service");

// 1. Predictive typing
const predictiveTyping = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    if (message.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message is too long",
      });
    }

    const prompt = `
You are an intelligent messaging assistant.

Suggest exactly 3 possible continuations for the user's unfinished message.

Rules:
- Suggestions must continue naturally from the draft.
- Consider conversation context.
- Keep suggestions short and relevant.
- Do not repeat the existing draft.
- Do not add explanations.
- Return valid JSON only.

Conversation:
${JSON.stringify(conversationHistory.slice(-5))}

Current message draft:
"${message}"

Return format:
{
  "suggestions": [
    "suggestion 1",
    "suggestion 2",
    "suggestion 3"
  ]
}
`;

    const result = await getJsonContent(prompt);
    console.log(result);

    return res.status(200).json({
      success: true,
      data: result.suggestions.slice(0, 3),
    });
  } catch (error) {
    console.error("Predictive typing error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate suggestions",
    });
  }
};


// 2. Smart replies
const smartReplies = async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({
        success: false,
        message: "Incoming message is required",
      });
    }

    const prompt = `
You are an AI messaging assistant.

Generate exactly 3 short, natural replies to the latest incoming message.

Rules:
- Replies must match the conversation context.
- Use a friendly, human tone.
- Keep replies under 15 words.
- Provide different response options.
- Do not explain your suggestions.
- Never pretend to know information that is not provided.
- Return valid JSON only.

Conversation history:
${JSON.stringify(conversationHistory.slice(-10))}

Latest incoming message:
"${message}"

Return format:
{
  "replies": [
    "reply 1",
    "reply 2",
    "reply 3"
  ]
}
`;

    const result = await getJsonContent(prompt);

    return res.status(200).json({
      success: true,
      data: result.replies.slice(0, 3),
    });
  } catch (error) {
    console.error("Smart replies error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate smart replies",
    });
  }
};

module.exports = {
  predictiveTyping,
  smartReplies,
};
