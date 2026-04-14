const OpenAI = require("openai");
require("dotenv").config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function test() {
  try {
    console.log("Testing OpenAI Vision with key:", process.env.OPENAI_API_KEY ? "Present" : "Missing");
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Tell me if this is a skin scan. Return JSON: { \"status\": \"TEST\" }"
            },
            {
              type: "image_url",
              image_url: {
                url: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/Google_Logo.svg/1200px-Google_Logo.svg.png",
              },
            },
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
