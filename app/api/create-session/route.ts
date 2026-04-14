import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { sessionsTable } from "@/config/schema";
import { auth } from "@clerk/nextjs/server";

export async function POST(req: Request) {
  try {
    // Check if DATABASE_URL is configured
    if (!process.env.DATABASE_URL) {
      console.error("Create Session Error: DATABASE_URL is not configured");
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }

    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { notes, selectedSpecialist } = await req.json();

    if (!notes || !selectedSpecialist) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const [session] = await db
      .insert(sessionsTable)
      .values({
        userId,
        notes,
        doctorSpecialist: selectedSpecialist,
      })
      .returning();

    return NextResponse.json({ success: true, session });
  } catch (err: any) {
    console.error("Create Session Error:", err?.message || err, err?.stack);
    return NextResponse.json({ error: err?.message || String(err) || "Server Error" }, { status: 500 });
  }
}
