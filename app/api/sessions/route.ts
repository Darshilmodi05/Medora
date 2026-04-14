import { NextResponse } from "next/server";
import { getDb } from "@/config/db"; // ✅ FIXED
import { sessionsTable } from "@/config/schema";
import { auth } from "@clerk/nextjs/server";
import { eq, desc } from "drizzle-orm";

export async function GET() {
    try {
        const db = getDb(); // ✅ IMPORTANT

        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // ✅ Fetch sessions
        const sessions = await db
            .select({
                id: sessionsTable.id,
                notes: sessionsTable.notes,
                doctorSpecialist: sessionsTable.doctorSpecialist,
                createdAt: sessionsTable.createdAt,
            })
            .from(sessionsTable)
            .where(eq(sessionsTable.userId, userId))
            .orderBy(desc(sessionsTable.createdAt));

        return NextResponse.json({ sessions });

    } catch (err) {
        console.error("Fetch Sessions Error:", err);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}