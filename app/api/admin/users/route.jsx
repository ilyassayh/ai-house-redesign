import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { users } from "@/config/schema";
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

// GET - List all users
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const adminEmail = searchParams.get("adminEmail");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "50");
    const sortBy = searchParams.get("sortBy") || "id";
    const order = searchParams.get("order") || "desc";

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
    
    // Handle sorting - default to id if invalid sortBy
    let orderBy;
    if (sortBy === "email") {
      orderBy = order === "asc" ? asc(users.email) : desc(users.email);
    } else if (sortBy === "credits") {
      orderBy = order === "asc" ? asc(users.credits) : desc(users.credits);
    } else if (sortBy === "name") {
      orderBy = order === "asc" ? asc(users.name) : desc(users.name);
    } else {
      orderBy = order === "asc" ? asc(users.id) : desc(users.id);
    }

    const allUsers = await db
      .select()
      .from(users)
      .orderBy(orderBy)
      .limit(limit)
      .offset(offset);

    const [countResult] = await db
      .select({ count: sql`count(*)` })
      .from(users);

    const total = Number(countResult?.count || 0);

    return NextResponse.json({
      ok: true,
      data: allUsers,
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

// POST - Update user (credits, admin status, etc.)
export async function POST(req) {
  try {
    const body = await req.json();
    const { adminEmail, userId, updates } = body;

    if (!adminEmail) {
      return NextResponse.json(
        { error: "adminEmail is required" },
        { status: 400 }
      );
    }

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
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

    // Build update object
    const updateData = {};
    if (updates.credits !== undefined) {
      updateData.credits = updates.credits;
    }
    if (updates.isAdmin !== undefined) {
      updateData.isAdmin = updates.isAdmin ? 1 : 0;
    }
    if (updates.name !== undefined) {
      updateData.name = updates.name;
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No valid updates provided" },
        { status: 400 }
      );
    }

    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, userId))
      .returning();

    return NextResponse.json({
      ok: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Server error" },
      { status: 500 }
    );
  }
}
