// app/api/suggest-doctors/route.ts
import { NextRequest, NextResponse } from "next/server";
import { AIDoctorAgents } from "@/shared/list";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    "X-Title": "Medora AI Medical Agent",
  }
});

interface SuggestDoctorRequest {
  notes?: string;
}

export async function POST(req: NextRequest) {
  try {
    const { notes = "" }: SuggestDoctorRequest = await req.json();

    if (!notes || notes.trim().length < 3) {
      return NextResponse.json([]);
    }

    const response = await openai.chat.completions.create({
      model: "openai/gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a medical triage assistant. Your task is to match patient notes to the correct medical specialists."
        },
        {
          role: "user",
          content: `Identify the most relevant medical specialist(s) from this list: 
          [Orthopedic, General Physician, Pediatrician, Dermatologist, ENT Specialist, Nutritionist, Cardiologist, Psychologist, Gynecologist, Dentist].

          Patient Notes: "${notes}"

          Rules:
          1. If the notes are just a greeting (hey, hi, hello) or contain NO medical information, return an empty array [].
          2. If the notes describe general symptoms, suggest "General Physician".
          3. Return ONLY a JSON array of specialist names.`
        }
      ],
      response_format: { type: "json_object" },
    });

    const content = response.choices[0].message.content || "{}";
    const parsed = JSON.parse(content);
    // OpenRouter/GPT might return { "specialists": [...] } or just [...]
    const suggestedNames: string[] = Array.isArray(parsed) ? parsed : (parsed.specialists || parsed.suggestions || []);

    const result = AIDoctorAgents.filter((doc) =>
      suggestedNames.includes(doc.specialist)
    );

    // If AI found nothing but it's not a greeting, fallback to General Physician
    if (result.length === 0 && notes.length > 10 && !/^(hey|hello|hi|good morning|hola)/i.test(notes)) {
      result.push(...AIDoctorAgents.filter(doc => doc.specialist === "General Physician"));
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("❌ Error in suggest-doctors route:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

