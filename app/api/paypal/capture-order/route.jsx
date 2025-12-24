import { NextResponse } from "next/server";
import { db } from "@/config/db";
import { users } from "@/config/schema";
import { eq } from "drizzle-orm";

const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID;
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET;
const PAYPAL_API_BASE =
  process.env.PAYPAL_API_BASE || "https://api-m.sandbox.paypal.com";

const PLAN_CREDITS = {
  starter: 10,
  pro: 30,
  ultimate: 80,
};

async function getAccessToken() {
  const auth = Buffer.from(
    `${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`
  ).toString("base64");

  const res = await fetch(`${PAYPAL_API_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to get PayPal token: ${errorText}`);
  }

  const data = await res.json();
  return data.access_token;
}

export async function POST(req) {
  try {
    const body = await req.json();
    const orderID = body?.orderID;
    const planId = body?.planId;
    const userEmail = body?.userEmail;

    if (!orderID || !planId || !userEmail) {
      return NextResponse.json(
        { error: "orderID, planId and userEmail are required" },
        { status: 400 }
      );
    }

    const creditsToAdd = PLAN_CREDITS[planId];
    if (!creditsToAdd) {
      return NextResponse.json(
        { error: "Invalid planId" },
        { status: 400 }
      );
    }

    const accessToken = await getAccessToken();

    const captureRes = await fetch(
      `${PAYPAL_API_BASE}/v2/checkout/orders/${orderID}/capture`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!captureRes.ok) {
      const errorText = await captureRes.text();
      throw new Error(`Failed to capture PayPal order: ${errorText}`);
    }

    const captureData = await captureRes.json();

    // Very basic success check
    const status = captureData?.status;
    if (status !== "COMPLETED") {
      return NextResponse.json(
        { error: "Payment not completed", paypalStatus: status },
        { status: 400 }
      );
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, userEmail));

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const newCredits = (user.credits ?? 0) + creditsToAdd;

    const [updatedUser] = await db
      .update(users)
      .set({ credits: newCredits })
      .where(eq(users.id, user.id))
      .returning();

    return NextResponse.json({
      ok: true,
      credits: updatedUser?.credits ?? newCredits,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to capture PayPal order" },
      { status: 500 }
    );
  }
}


