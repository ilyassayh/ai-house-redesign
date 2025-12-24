import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { users, roomRedesigns } from "@/config/schema";
import { eq, sql } from "drizzle-orm";

// Helper to check if user is admin
async function checkAdmin(userEmail) {
  if (!userEmail) return false;
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, userEmail));
  return (user?.isAdmin ?? 0) === 1;
}

// GET - Get admin dashboard statistics
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const adminEmail = searchParams.get("adminEmail");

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

    // Get total users
    const [userCount] = await db
      .select({ count: sql`count(*)` })
      .from(users);

    // Get total redesigns
    const [redesignCount] = await db
      .select({ count: sql`count(*)` })
      .from(roomRedesigns);

    // Get total credits across all users
    const [creditsSum] = await db
      .select({ total: sql`sum(${users.credits})` })
      .from(users);

    // Get admin users count
    const [adminCount] = await db
      .select({ count: sql`count(*)` })
      .from(users)
      .where(eq(users.isAdmin, 1));

    // Get redesigns in last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysAgoISO = sevenDaysAgo.toISOString();

    let recentRedesignsCount = 0;
    try {
      const [recentRedesigns] = await db
        .select({ count: sql<number>`count(*)` })
        .from(roomRedesigns)
        .where(sql`${roomRedesigns.createdAt} >= ${sevenDaysAgoISO}::timestamptz`);
      recentRedesignsCount = Number(recentRedesigns?.count || 0);
    } catch (dateErr) {
      console.error("Error fetching recent redesigns:", dateErr);
      // If date query fails, try a simpler approach
      try {
        const allRedesigns = await db.select().from(roomRedesigns);
        recentRedesignsCount = allRedesigns.filter(r => {
          const createdAt = new Date(r.createdAt);
          return createdAt >= sevenDaysAgo;
        }).length;
      } catch (fallbackErr) {
        console.error("Fallback query also failed:", fallbackErr);
        recentRedesignsCount = 0;
      }
    }

    // Get redesigns by room type
    let redesignsByRoomType = [];
    try {
      redesignsByRoomType = await db
        .select({
          roomType: roomRedesigns.roomType,
          count: sql<number>`count(*)`,
        })
        .from(roomRedesigns)
        .groupBy(roomRedesigns.roomType);
    } catch (err) {
      console.error("Error fetching redesigns by room type:", err);
      redesignsByRoomType = [];
    }

    // Get redesigns by design type
    let redesignsByDesignType = [];
    try {
      redesignsByDesignType = await db
        .select({
          designType: roomRedesigns.designType,
          count: sql<number>`count(*)`,
        })
        .from(roomRedesigns)
        .groupBy(roomRedesigns.designType);
    } catch (err) {
      console.error("Error fetching redesigns by design type:", err);
      redesignsByDesignType = [];
    }

    return NextResponse.json({
      ok: true,
      data: {
        users: {
          total: Number(userCount?.count || 0),
          admins: Number(adminCount?.count || 0),
        },
        redesigns: {
          total: Number(redesignCount?.count || 0),
          last7Days: recentRedesignsCount,
        },
        credits: {
          total: Number(creditsSum?.total || 0),
        },
        breakdown: {
          byRoomType: redesignsByRoomType.map((r) => ({
            roomType: r.roomType,
            count: Number(r.count),
          })),
          byDesignType: redesignsByDesignType.map((r) => ({
            designType: r.designType,
            count: Number(r.count),
          })),
        },
      },
    });
  } catch (err) {
    console.error("Admin stats error:", err);
    return NextResponse.json(
      { 
        error: err?.message || "Server error",
        details: process.env.NODE_ENV === "development" ? err?.stack : undefined
      },
      { status: 500 }
    );
  }
}
