// scripts/test-brevo.ts
import "dotenv/config";
import axios from "axios";

async function testBrevo() {
  const brevoApiKey = process.env.BREVO_API_KEY;
  if (!brevoApiKey) {
    console.error("❌ BREVO_API_KEY is missing in .env");
    process.exit(1);
  }

  const recipientEmail = process.argv[2] || "urvagandhi24@gmail.com";
  console.log(`🚀 Sending test email to: ${recipientEmail}...`);

  try {
    const response = await axios.post(
      "https://api.brevo.com/v3/smtp/email",
      {
        sender: { name: "Medora Clinic", email: "darshilmodi2607@gmail.com" },
        to: [{ email: recipientEmail }],
        subject: "Medora Brevo Service Test",
        htmlContent: `
          <h1>Brevo Service Test</h1>
          <p>This is a test email from the Medora application to verify that Brevo integration is working correctly.</p>
          <p>Sent at: ${new Date().toLocaleString()}</p>
        `,
      },
      {
        headers: {
          "accept": "application/json",
          "api-key": brevoApiKey,
          "content-type": "application/json",
        },
      }
    );

    console.log("✅ Brevo API Response Status:", response.status);
    console.log("✅ Brevo API Response Data:", JSON.stringify(response.data, null, 2));
    console.log("🎉 Test email sent successfully!");
  } catch (error: any) {
    console.error("❌ Error testing Brevo services:");
    if (error.response) {
      console.error("Status:", error.response.status);
      console.error("Data:", JSON.stringify(error.response.data, null, 2));
    } else {
      console.error("Message:", error.message);
    }
    process.exit(1);
  }
}

testBrevo();
