import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { db } from "@/config/db";
import { messagesTable, sessionsTable } from "@/config/schema";
import { eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json(
        { error: "Session ID required" },
        { status: 400 }
      );
    }

    console.log("📥 Fetching messages for session:", sessionId);

    // ✅ STEP 1: Fetch messages directly from DB (NO API CALL)
    const messages = await db
      .select()
      .from(messagesTable)
      .where(eq(messagesTable.sessionId, Number(sessionId)));

    // Fetch session info to get the actual specialist assigned
    const sessionInfo = await db.select({
      doctorSpecialist: sessionsTable.doctorSpecialist
    }).from(sessionsTable).where(eq(sessionsTable.id, Number(sessionId))).limit(1);

    const actualSpecialist = sessionInfo[0]?.doctorSpecialist || "General Physician";

    if (!messages || messages.length === 0) {
      return NextResponse.json({
        problem: "No conversation found",
        advice: "Please try again after chatting",
        remedies: [],
        medicines: [],
        specialization: actualSpecialist,
      });
    }

    // ✅ STEP 2: Convert conversation
    const conversation = messages
      .map((m: any) => `${m.sender}: ${m.content}`)
      .join("\n");

    console.log("🧠 Conversation:\n", conversation);

    // ✅ STEP 3: AI Prompt (STRICT JSON)
    const prompt = `
You are a professional medical AI doctor.

Analyze the conversation and return ONLY JSON (no extra text):

{
  "problem": "short summary of patient's problem",
  "advice": "clear final doctor advice",
  "remedies": ["remedy1", "remedy2"],
  "medicines": ["medicine1", "medicine2"],
  "specialization": "General Physician"
}

Conversation:
${conversation}
`;

    const openai = new OpenAI({
      baseURL: "https://openrouter.ai/api/v1",
      apiKey: process.env.OPENROUTER_API_KEY,
      defaultHeaders: {
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "Medora AI",
      },
    });

    // ✅ STEP 4: Call AI
    const completion = await openai.chat.completions.create({
      model: "openrouter/auto",
      messages: [{ role: "user", content: prompt }],
    });

    const text = completion.choices[0]?.message?.content || "{}";

    console.log("🤖 AI RAW RESPONSE:", text);

    // ✅ STEP 5: Parse JSON safely (strip markdown code fences if present)
    let parsed;

    try {
      // Strip markdown code fences like ```json ... ``` or ``` ... ```
      let cleanedText = text.trim();
      if (cleanedText.startsWith("```")) {
        cleanedText = cleanedText.replace(/^```(?:json)?\s*\n?/, "").replace(/\n?```\s*$/, "");
      }
      cleanedText = cleanedText.trim();

      parsed = JSON.parse(cleanedText);
    } catch (err) {
      console.error("❌ JSON parse failed:", text);

      // Try one more time to extract JSON from the text
      try {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error("No JSON found");
        }
      } catch {
        return NextResponse.json({
          problem: "Could not detect problem",
          advice: text,
          remedies: [],
          medicines: [],
          specialization: "General Physician",
        });
      }
    }

    // ✅ STEP 6: Final response (safe fallback)
    return NextResponse.json({
      problem: parsed.problem || "No problem detected",
      advice: parsed.advice || "No advice available",
      remedies: parsed.remedies || [],
      medicines: parsed.medicines || [],
      specialization: actualSpecialist, // Use the actual specialist from the session
    });

  } catch (err: any) {
    console.error("💥 Result Summary Error:", err);

    return NextResponse.json(
      { error: err.message || "Error generating summary" },
      { status: 500 }
    );
  }
}