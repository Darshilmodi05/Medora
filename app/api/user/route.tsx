import { getDb } from "@/config/db"; // ✅ FIXED
import { eq } from "drizzle-orm";
import { usersTable } from "@/config/schema";
import { currentUser } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const user = await currentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const db = getDb(); // ✅ IMPORTANT

    const email = user.primaryEmailAddress?.emailAddress || "";

    // ✅ Check if user exists
    const users = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email));

    // ✅ If not exists → insert
    if (users.length === 0) {
      const result = await db
        .insert(usersTable)
        .values({
          name: user.fullName || "",
          email,
          clerkId: user.id, // ✅ ADDED
          credits: 10,
        })
        .returning();

      return NextResponse.json(result[0]);
    }

    // ✅ If exists → return user
    return NextResponse.json(users[0]);

  } catch (e: any) {
    console.error("Database connection error in /api/user:", e);
    return NextResponse.json(
      { error: e.message || String(e) },
      { status: 500 }
    );
  }
}