import { db } from "@/config/db";
import { appointmentsTable, doctorsTable } from "@/config/schema";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { format } from "date-fns";
import { render } from "@react-email/render";
import PatientConfirmationEmail from "@/app/emails/PatientConfirmationEmail";
import DoctorNotificationEmail from "@/app/emails/DoctorNotificationEmail";
import { randomUUID } from "crypto";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { doctorId, sessionId, slotTime: slotTimeString } = body;
    const slotTime = new Date(slotTimeString);

    if (!doctorId || !sessionId || isNaN(slotTime.getTime())) {
      return NextResponse.json(
        { error: "Missing or invalid doctorId, sessionId, or slotTime" },
        { status: 400 }
      );
    }

    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const patientName = `${user.firstName || ""} ${user.lastName || ""}`.trim();
    const patientEmail = user.emailAddresses?.[0]?.emailAddress;

    if (!patientEmail) {
      return NextResponse.json({ error: "Patient email not found" }, { status: 400 });
    }

    const [doctor] = await db.select().from(doctorsTable).where(eq(doctorsTable.id, doctorId));

    if (!doctor || !doctor.email) {
      return NextResponse.json({ error: "Doctor not found or missing email" }, { status: 404 });
    }

    // Check if the slot is already booked
    const existingAppointment = await db.select().from(appointmentsTable).where(
      and(
        eq(appointmentsTable.doctorId, doctorId),
        eq(appointmentsTable.slotTime, slotTime)
      )
    ).limit(1);

    if (existingAppointment.length > 0) {
      return NextResponse.json({ error: "This time slot is no longer available." }, { status: 409 });
    }

    const meetId = randomUUID();
    const meetLink = `https://meet.jit.si/${meetId}`;

    await db.insert(appointmentsTable).values({
      userId,
      doctorId,
      sessionId: Number(sessionId),
      date: slotTime,
      slotTime,
      patientName,
      patientEmail,
      status: "confirmed",
      videoLink: meetLink,
    });

    const formattedDate = format(slotTime, "eeee, MMMM dd, yyyy 'at' hh:mm a");

    try {
      // 3. Send confirmation emails via Brevo
      const brevoApiKey = process.env.BREVO_API_KEY;

      if (!brevoApiKey) {
        throw new Error("BREVO_API_KEY is missing");
      }

      const patientEmailHtml = await render(
        PatientConfirmationEmail({
          patientName,
          doctorName: doctor.name,
          appointmentDate: formattedDate,
          meetLink: meetLink,
        })
      );

      const doctorEmailHtml = await render(
        DoctorNotificationEmail({
          doctorName: doctor.name,
          patientName,
          appointmentDate: formattedDate,
          meetLink: meetLink,
        })
      );

      const sendEmail = async (to: string, subject: string, htmlContent: string) => {
        const response = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: {
            "accept": "application/json",
            "api-key": brevoApiKey,
            "content-type": "application/json",
          },
          body: JSON.stringify({
            sender: { name: "Medora Clinic", email: "darshilmodi2607@gmail.com" },
            to: [{ email: to }],
            subject: subject,
            htmlContent: htmlContent,
          }),
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error(`❌ Brevo Error (${to}):`, JSON.stringify(errorData));
          throw new Error(`Brevo failed for ${to}: ${response.statusText}`);
        }

        console.log(`✅ Email sent successfully to: ${to}`);
        return response.json();
      };

      await Promise.all([
        sendEmail(patientEmail, "Your Appointment is Confirmed!", patientEmailHtml),
        sendEmail(doctor.email, `New Appointment with ${patientName}`, doctorEmailHtml),
      ]);

    } catch (emailErr) {
      console.error("Failed to send confirmation emails with Brevo:", emailErr);
    }

    return NextResponse.json({ success: true, meetLink });
  } catch (err: any) {
    console.error("[BOOK_APPOINTMENT_ERROR]", err.message || err);
    return NextResponse.json(
      { error: err.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}