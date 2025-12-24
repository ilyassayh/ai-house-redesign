import { NextResponse } from "next/server";

const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID;
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET;
const PAYPAL_API_BASE =
  process.env.PAYPAL_API_BASE || "https://api-m.sandbox.paypal.com";

const PLANS = {
  starter: { amount: "5.00", currency: "USD" },
  pro: { amount: "12.00", currency: "USD" },
  ultimate: { amount: "25.00", currency: "USD" },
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
    const planId = body?.planId;
    const plan = planId ? PLANS[planId] : null;

    if (!plan) {
      return NextResponse.json(
        { error: "Invalid planId" },
        { status: 400 }
      );
    }

    const accessToken = await getAccessToken();

    const orderRes = await fetch(`${PAYPAL_API_BASE}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [
          {
            amount: {
              currency_code: plan.currency,
              value: plan.amount,
            },
          },
        ],
      }),
    });

    if (!orderRes.ok) {
      const errorText = await orderRes.text();
      throw new Error(`Failed to create PayPal order: ${errorText}`);
    }

    const order = await orderRes.json();

    return NextResponse.json({ id: order.id });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Failed to create PayPal order" },
      { status: 500 }
    );
  }
}


