import { db } from "@/config/db";
import { users } from "@/config/schema"; // make sure your schema exports `users`
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { user } = await req.json();

    if (!user) {
      return NextResponse.json({ error: "Missing user in body" }, { status: 400 });
    }

    const email = user?.primaryEmailAddress?.emailAddress;
    const name = user?.fullName || user?.firstName || "";
    const imageUrl = user?.imageUrl || "";

    if (!email) {
      return NextResponse.json({ error: "Missing user email" }, { status: 400 });
    }

    // 1) Check if user already exists
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    if (existing.length > 0) {
      return NextResponse.json(
        { message: "User already exists", user: existing[0] },
        { status: 200 }
      );
    }

    // 2) Create user
    await db.insert(users).values({
      name,
      email,
      imageUrl,
      credits: 4,
    });

    // 3) Fetch created user (optional but helpful)
    const created = await db
      .select()
      .from(users)
      .where(eq(users.email, email));

    return NextResponse.json(
      { message: "User created", user: created[0] || null },
      { status: 201 }
    );
  } catch (err) {
    console.error("verify-user API error:", err);
    return NextResponse.json(
      { error: "Internal server error", details: String(err?.message || err) },
      { status: 500 }
    );
  }
}
