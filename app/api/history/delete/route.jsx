import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { roomRedesigns } from "@/config/schema";
import { and, eq } from "drizzle-orm";

export async function POST(req) {
  try {
    const body = await req.json();
    const id = body?.id;
    const userEmail = body?.userEmail;

    if (!id || !userEmail) {
      return NextResponse.json(
        { error: "id and userEmail are required" },
        { status: 400 }
      );
    }

    const deleted = await db
      .delete(roomRedesigns)
      .where(and(eq(roomRedesigns.id, id), eq(roomRedesigns.userEmail, userEmail)))
      .returning();

    if (!deleted.length) {
      return NextResponse.json(
        { error: "Record not found or not owned by user" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to delete record" },
      { status: 500 }
    );
  }
}


