import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { roomRedesigns, users } from "@/config/schema";
import { eq, desc, asc, sql } from "drizzle-orm";

// Helper to check if user is admin
async function checkAdmin(userEmail) {
  if (!userEmail) return false;
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, userEmail));
  return (user?.isAdmin ?? 0) === 1;
}

// GET - List all redesigns
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const adminEmail = searchParams.get("adminEmail");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const order = searchParams.get("order") || "desc";
    const userEmail = searchParams.get("userEmail"); // Optional filter

    if (!adminEmail) {
      return NextResponse.json(
        { error: "adminEmail query parameter is required" },
        { status: 400 }
      );
    }

    const isAdmin = await checkAdmin(adminEmail);
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Unauthorized: Admin access required" },
        { status: 403 }
      );
    }

    const offset = (page - 1) * limit;
    
    // Handle sorting - default to createdAt if invalid sortBy
    let orderBy;
    if (sortBy === "roomType") {
      orderBy = order === "asc" ? asc(roomRedesigns.roomType) : desc(roomRedesigns.roomType);
    } else if (sortBy === "designType") {
      orderBy = order === "asc" ? asc(roomRedesigns.designType) : desc(roomRedesigns.designType);
    } else if (sortBy === "id") {
      orderBy = order === "asc" ? asc(roomRedesigns.id) : desc(roomRedesigns.id);
    } else {
      orderBy = order === "asc" ? asc(roomRedesigns.createdAt) : desc(roomRedesigns.createdAt);
    }

    let query = db.select().from(roomRedesigns);

    if (userEmail) {
      query = query.where(eq(roomRedesigns.userEmail, userEmail));
    }

    const allRedesigns = await query.orderBy(orderBy).limit(limit).offset(offset);

    const [countResult] = await db
      .select({ count: sql`count(*)` })
      .from(roomRedesigns);

    const total = Number(countResult?.count || 0);

    return NextResponse.json({
      ok: true,
      data: allRedesigns,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Server error" },
      { status: 500 }
    );
  }
}

// DELETE - Delete a redesign
export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const adminEmail = searchParams.get("adminEmail");
    const redesignId = searchParams.get("id");

    if (!adminEmail) {
      return NextResponse.json(
        { error: "adminEmail query parameter is required" },
        { status: 400 }
      );
    }

    if (!redesignId) {
      return NextResponse.json(
        { error: "id query parameter is required" },
        { status: 400 }
      );
    }

    const isAdmin = await checkAdmin(adminEmail);
    if (!isAdmin) {
      return NextResponse.json(
        { error: "Unauthorized: Admin access required" },
        { status: 403 }
      );
    }

    await db
      .delete(roomRedesigns)
      .where(eq(roomRedesigns.id, parseInt(redesignId)));

    return NextResponse.json({
      ok: true,
      message: "Redesign deleted successfully",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Server error" },
      { status: 500 }
    );
  }
}
