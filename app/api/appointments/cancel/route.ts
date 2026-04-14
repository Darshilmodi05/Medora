import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { appointmentsTable } from "@/config/schema";
import { auth } from "@clerk/nextjs/server";
import { eq, and } from "drizzle-orm";

export async function POST(req: Request) {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { appointmentId } = await req.json();

        if (!appointmentId) {
            return NextResponse.json({ error: "Missing appointmentId" }, { status: 400 });
        }

        // Verify the appointment belongs to the authenticated user
        const appointment = await db
            .select()
            .from(appointmentsTable)
            .where(
                and(
                    eq(appointmentsTable.id, Number(appointmentId)),
                    eq(appointmentsTable.userId, userId)
                )
            )
            .limit(1);

        if (appointment.length === 0) {
            return NextResponse.json({ error: "Appointment not found or unauthorized" }, { status: 404 });
        }

        if (appointment[0].status === "cancelled") {
            return NextResponse.json({ error: "Appointment is already cancelled" }, { status: 400 });
        }

        // Update appointment status to cancelled
        await db
            .update(appointmentsTable)
            .set({ status: "cancelled" })
            .where(eq(appointmentsTable.id, Number(appointmentId)));

        return NextResponse.json({ success: true, message: "Appointment cancelled successfully" });
    } catch (err) {
        console.error("Cancel Appointment Error:", err);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}
