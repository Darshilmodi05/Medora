import { NextResponse } from "next/server";
import OpenAI from "openai";

// Switched to OpenRouter as fallback for quota issues
const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    "X-Title": "Medora AI Medical Agent",
  }
});

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No image file provided" }, { status: 400 });
    }

    // Convert file to base64 for OpenAI/OpenRouter
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = buffer.toString("base64");

    const diagnosisMapping: Record<string, { name: string; risk: string; advice: string }> = {
      akiec: { name: "Actinic Keratoses", risk: "Medium", advice: "Please consult a dermatologist for a biopsy." },
      bcc: { name: "Basal Cell Carcinoma (Skin Cancer)", risk: "High", advice: "Surgical removal is often required. Consult urgently." },
      bkl: { name: "This is non cancerous", risk: "Low", advice: "Typically harmless, but monitoring is recommended." },
      df: { name: "This is non cancerous", risk: "Low", advice: "Common benign skin growth." },
      mel: { name: "Melanoma (Skin Cancer)", risk: "Critical", advice: "Urgent consultation required. This lesion shows signs of malignancy." },
      nv: { name: "This is non cancerous", risk: "Low", advice: "Common mole. Keep an eye on any changes in shape or color." },
      vasc: { name: "This is non cancerous", risk: "Low", advice: "Benign blood vessel growth." }
    };

    const response = await openai.chat.completions.create({
      model: "openai/gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `You are a medical AI assistant specializing in dermatology. Analyze this image.
              1. Determine if this image is a close-up photograph of human skin, a mole, or a skin lesion intended for medical diagnosis.
              2. If the image is NOT a medical skin photograph (e.g., face, full body, animal, object, landscape), return "NOT_SKIN_SCANNER".
              3. If the image is completely random, noise, corrupted, or invalid, return "INVALID_IMAGE".
              4. If it IS a medical skin photograph, classify it into one of these categories: [akiec, bcc, bkl, df, mel, nv, vasc].
              
              Return ONLY a JSON object in this format:
              {
                "status": "SKIN" | "NOT_SKIN_SCANNER" | "INVALID_IMAGE",
                "category": "id_from_list" | null,
                "confidence": number_percent
              }`
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`,
              },
            },
          ],
        },
      ],
      response_format: { type: "json_object" },
    });

    const resultText = response.choices[0].message.content;
    const aiResult = JSON.parse(resultText || "{}");

    if (aiResult.status === "NOT_SKIN_SCANNER" || aiResult.status === "INVALID_IMAGE") {
      return NextResponse.json({
        success: true,
        diagnosis: "invalid image",
        riskLevel: "Error",
        description: "The uploaded image is invalid or not a recognized skin scanner image. Please upload a clear close-up medical photo.",
        confidence: "0%"
      });
    }

    const diagnosis = diagnosisMapping[aiResult.category] || diagnosisMapping.bkl;

    return NextResponse.json({
      success: true,
      diagnosis: diagnosis.name,
      riskLevel: diagnosis.risk,
      description: diagnosis.advice,
      confidence: (aiResult.confidence || 90).toFixed(2) + "%"
    });


  } catch (error: any) {
    console.error("Analysis Error:", error);
    return NextResponse.json({ error: "Failed to analyze image: " + error.message }, { status: 500 });
  }
}


