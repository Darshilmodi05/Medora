import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { sessionsTable, messagesTable } from "@/config/schema";
import { auth } from "@clerk/nextjs/server";
import { eq, and } from "drizzle-orm";

export async function DELETE(req: Request) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { sessionId } = await req.json();

        if (!sessionId) {
            return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
        }

        // Verify the session belongs to the authenticated user
        const session = await db
            .select()
            .from(sessionsTable)
            .where(
                and(
                    eq(sessionsTable.id, Number(sessionId)),
                    eq(sessionsTable.userId, userId)
                )
            )
            .limit(1);

        if (session.length === 0) {
            return NextResponse.json({ error: "Session not found or unauthorized" }, { status: 404 });
        }

        // Delete associated messages first (cascade)
        await db
            .delete(messagesTable)
            .where(eq(messagesTable.sessionId, Number(sessionId)));

        // Delete the session
        await db
            .delete(sessionsTable)
            .where(eq(sessionsTable.id, Number(sessionId)));

        return NextResponse.json({ success: true, message: "Session deleted successfully" });
    } catch (err) {
        console.error("Delete Session Error:", err);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}
