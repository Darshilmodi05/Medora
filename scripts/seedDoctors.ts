// scripts/seedDoctors.ts
import "dotenv/config";
import { db } from "@/config/db";
import { doctorsTable } from "@/config/schema";
import { eq } from "drizzle-orm";

async function seedDoctors() {
  try {
    const commonSlots = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];
    const weeklyAvailability: {
      day: "Sunday" | "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday";
      slots: string[];
    }[] = [
        { day: "Monday", slots: commonSlots },
        { day: "Tuesday", slots: commonSlots },
        { day: "Wednesday", slots: commonSlots },
        { day: "Thursday", slots: commonSlots },
        { day: "Friday", slots: commonSlots },
      ];

    const doctors = [
      {
        name: "Dr. Sarah Johnson",
        email: "jaguwalazeel@gmail.com",
        specialization: "General Physician",
        profileImage: "https://xsgames.co/randomusers/assets/avatars/female/1.jpg",
        bio: "Experienced GP with 10+ years in family medicine.",
        weeklyAvailability,
      },
      {
        name: "Dr. Rajesh Mehta",
        email: "jaguwalatina@gmail.com",
        specialization: "Pediatrician",
        profileImage: "https://xsgames.co/randomusers/assets/avatars/male/2.jpg",
        bio: "Specialist in child healthcare and vaccinations.",
        weeklyAvailability,
      },
      {
        name: "Dr. Emily Carter",
        email: "emily@gmail.com",
        specialization: "Dermatologist",
        profileImage: "https://xsgames.co/randomusers/assets/avatars/female/3.jpg",
        bio: "Expert in skin, hair, and nail treatments.",
        weeklyAvailability,
      },
      {
        name: "Dr. Anil Sharma",
        email: "anil@gmail.com",
        specialization: "Cardiologist",
        profileImage: "https://xsgames.co/randomusers/assets/avatars/male/4.jpg",
        bio: "Heart specialist with 15+ years of experience.",
        weeklyAvailability,
      },
      {
        name: "Dr. Priya Verma",
        email: "priya@gmail.com",
        specialization: "Psychologist",
        profileImage: "https://xsgames.co/randomusers/assets/avatars/female/5.jpg",
        bio: "Mental health expert focused on therapy and counseling.",
        weeklyAvailability,
      },
      {
        name: "Dr. Amit Singh",
        email: "amit@gmail.com",
        specialization: "Nutritionist",
        profileImage: "https://xsgames.co/randomusers/assets/avatars/male/6.jpg",
        bio: "Diet and nutrition expert for healthy living.",
        weeklyAvailability,
      },
      {
        name: "Dr. Neha Rao",
        email: "neha@gmail.com",
        specialization: "ENT Specialist",
        profileImage: "https://xsgames.co/randomusers/assets/avatars/female/7.jpg",
        bio: "Specialist in ear, nose, and throat disorders.",
        weeklyAvailability,
      },
      {
        name: "Dr. Vikram Desai",
        email: "vikram@gmail.com",
        specialization: "Orthopedic",
        profileImage: "https://xsgames.co/randomusers/assets/avatars/male/8.jpg",
        bio: "Bone and joint specialist with surgical experience.",
        weeklyAvailability,
      },
      {
        name: "Dr. Meenal Joshi",
        email: "meenal@gmail.com",
        specialization: "Gynecologist",
        profileImage: "https://xsgames.co/randomusers/assets/avatars/female/9.jpg",
        bio: "Women's health expert with focus on prenatal care.",
        weeklyAvailability,
      },
      {
        name: "Dr. Alex Thomas",
        email: "alex@gmail.com",
        specialization: "Dentist",
        profileImage: "https://xsgames.co/randomusers/assets/avatars/male/10.jpg",
        bio: "General dentist for oral hygiene and procedures.",
        weeklyAvailability,
      },
    ];

    for (const doc of doctors) {
      const existing = await db
        .select()
        .from(doctorsTable)
        .where(eq(doctorsTable.name, doc.name));

      if (existing.length === 0) {
        await db.insert(doctorsTable).values(doc);
        console.log(`✅ Inserted: ${doc.name}`);
      } else {
        // Update existing doctor to include availability if it was missing
        await db.update(doctorsTable)
          .set({
            weeklyAvailability: doc.weeklyAvailability,
            profileImage: doc.profileImage // Update to real avatar URLs
          })
          .where(eq(doctorsTable.name, doc.name));
        console.log(`ℹ️ Updated: ${doc.name}`);
      }
    }

    console.log("🎉 Doctors seed completed!");
  } catch (err) {
    console.error("❌ Error seeding doctors:", err);
  }
}

seedDoctors()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));