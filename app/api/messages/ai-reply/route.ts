import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { message } = await req.json();

    if (!message) {
      return NextResponse.json({ error: "Message required" }, { status: 400 });
    }

    const openai = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: process.env.OPENROUTER_API_KEY,
      defaultHeaders: {
        "HTTP-Referer": "http://localhost:3000", // required sometimes
        "X-Title": "Medora AI",
      },
    });

    const completion = await openai.chat.completions.create({
      model: "openrouter/auto", // ✅ AUTO FIX
      messages: [
        {
          role: "system",
          content: "You are a helpful medical assistant. Give short and clear answers.",
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    const reply = completion.choices[0]?.message?.content || "";

    return NextResponse.json({ reply });

  } catch (err: any) {
    console.error("AI reply error:", err);
    return NextResponse.json(
      { error: err.message || "AI error" },
      { status: 500 }
    );
  }
}