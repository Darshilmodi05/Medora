import { NextResponse } from "next/server";
import { render } from "@react-email/render";
import { currentUser } from "@clerk/nextjs/server";
import PatientConfirmationEmail from "@/app/emails/PatientConfirmationEmail";

export async function GET() {
  try {
    const brevoApiKey = process.env.BREVO_API_KEY;
    if (!brevoApiKey) {
      return NextResponse.json({ error: "BREVO_API_KEY is missing" }, { status: 500 });
    }

    const user = await currentUser();
    // Use logged in user email, fallback to test email provided by user
    const patientEmail = user?.primaryEmailAddress?.emailAddress;
    const patientName = user?.fullName || "Test User";
    const doctorName = "Dr. Test";
    const formattedDate = "Monday, January 01, 2024 at 10:00 AM";
    const meetLink = "https://meet.jit.si/test-session";

    const patientEmailHtml = await render(
      PatientConfirmationEmail({
        patientName,
        doctorName,
        appointmentDate: formattedDate,
        meetLink: meetLink,
      })
    );

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "accept": "application/json",
        "api-key": brevoApiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: { name: "Medora Clinic", email: "darshilmodi2607@gmail.com" },
        to: [{ email: patientEmail }],
        subject: "Test Appointment Confirmation (New Sender)",
        htmlContent: patientEmailHtml,
      }),
    });

    const result = await response.json();
    return NextResponse.json({
      status: response.status,
      statusText: response.statusText,
      result
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
