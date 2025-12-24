import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { roomRedesigns } from "@/config/schema";
import { eq, desc } from "drizzle-orm";

export async function POST(req) {
  try {
    const body = await req.json();
    const userEmail = body?.userEmail;

    if (!userEmail) {
      return NextResponse.json(
        { error: "userEmail is required" },
        { status: 400 }
      );
    }

    const history = await db
      .select()
      .from(roomRedesigns)
      .where(eq(roomRedesigns.userEmail, userEmail))
      .orderBy(desc(roomRedesigns.createdAt));

    return NextResponse.json({
      ok: true,
      data: history,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to load history" },
      { status: 500 }
    );
  }
}


