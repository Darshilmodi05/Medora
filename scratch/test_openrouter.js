const OpenAI = require("openai");
require("dotenv").config();

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

async function test() {
  try {
    console.log("Testing OpenRouter with key:", process.env.OPENROUTER_API_KEY ? "Present" : "Missing");
    const response = await openai.chat.completions.create({
      model: "openai/gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Hello, reply only with JSON: { \"status\": \"OK\" }"
            }
          ],
        },
      ],
      response_format: { type: "json_object" },
    });
    console.log("Result:", response.choices[0].message.content);
  } catch (error) {
    console.error("Error:", error);
  }
}

test();
