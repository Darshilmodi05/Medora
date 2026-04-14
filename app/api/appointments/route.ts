import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { appointmentsTable, doctorsTable } from "@/config/schema";
import { auth } from "@clerk/nextjs/server";
import { eq, desc } from "drizzle-orm";

export async function GET() {
    try {
        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch all appointments for the authenticated user with doctor details
        const appointments = await db
            .select({
                id: appointmentsTable.id,
                date: appointmentsTable.date,
                slotTime: appointmentsTable.slotTime,
                status: appointmentsTable.status,
                videoLink: appointmentsTable.videoLink,
                doctorId: appointmentsTable.doctorId,
                sessionId: appointmentsTable.sessionId,
                doctorName: doctorsTable.name,
                specialization: doctorsTable.specialization,
                doctorImage: doctorsTable.profileImage,
            })
            .from(appointmentsTable)
            .leftJoin(doctorsTable, eq(appointmentsTable.doctorId, doctorsTable.id))
            .where(eq(appointmentsTable.userId, userId))
            .orderBy(desc(appointmentsTable.date));

        return NextResponse.json({ appointments });
    } catch (err) {
        console.error("Fetch Appointments Error:", err);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}
