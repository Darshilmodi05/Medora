import { NextResponse } from "next/server";
import { getDb } from "@/config/db";
import { sessionsTable, appointmentsTable, doctorsTable } from "@/config/schema";
import { auth } from "@clerk/nextjs/server";
import { eq, count, asc } from "drizzle-orm";

export async function GET() {
    try {
        const db = getDb();

        const { userId } = await auth();

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // ✅ Total sessions
        const sessionsResult = await db
            .select({ count: count() })
            .from(sessionsTable)
            .where(eq(sessionsTable.userId, userId));

        const totalSessions = sessionsResult[0]?.count || 0;

        // ✅ Total appointments
        const appointmentsResult = await db
            .select({ count: count() })
            .from(appointmentsTable)
            .where(eq(appointmentsTable.userId, userId));

        const totalAppointments = appointmentsResult[0]?.count || 0;

        // ✅ Get upcoming appointments
        const now = new Date();

        const upcomingAppointments = await db
            .select({
                id: appointmentsTable.id,
                date: appointmentsTable.date,
                slotTime: appointmentsTable.slotTime,
                status: appointmentsTable.status,
                doctorName: doctorsTable.name,
                specialization: doctorsTable.specialization,
            })
            .from(appointmentsTable)
            .leftJoin(doctorsTable, eq(appointmentsTable.doctorId, doctorsTable.id))
            .where(eq(appointmentsTable.userId, userId))
            .orderBy(asc(appointmentsTable.date))
            .limit(5);

        // ✅ Type-safe filtering
        type AppointmentType = typeof upcomingAppointments[number];

        const futureAppointments = upcomingAppointments.filter(
            (appt: AppointmentType) =>
                appt.date &&
                new Date(appt.date) >= now &&
                appt.status !== "cancelled"
        );

        const nextAppointment =
            futureAppointments.length > 0 ? futureAppointments[0] : null;

        return NextResponse.json({
            totalSessions,
            totalAppointments,
            nextAppointment,
        });

    } catch (err) {
        console.error("Dashboard Stats Error:", err);
        return NextResponse.json({ error: "Server Error" }, { status: 500 });
    }
}