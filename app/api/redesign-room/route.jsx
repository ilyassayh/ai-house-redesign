import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { db } from "@/config/db";
import { roomRedesigns, users } from "@/config/schema";
import { eq } from "drizzle-orm";
import Replicate from "replicate";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;
const BUCKET_NAME = "room-redesign";

// Server-side Supabase client (service role) to bypass RLS for uploads
const supabaseAdmin =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    : null;

const replicate = REPLICATE_API_TOKEN
  ? new Replicate({
      auth: REPLICATE_API_TOKEN,
    })
  : null;

export async function POST(req) {
  try {
    const body = await req.json();

    const { roomType, designType, rawImageUrl } = body;
    const additionalReq = body.additionalReq ?? body.additionalRequirement ?? "";
    const userEmail = body.userEmail ?? body.email ?? "";

    // ✅ Basic validation
    if (!rawImageUrl) {
      return NextResponse.json(
        { error: "rawImageUrl is required (upload the image first)." },
        { status: 400 }
      );
    }
    if (!roomType || !designType) {
      return NextResponse.json(
        { error: "roomType and designType are required." },
        { status: 400 }
      );
    }

    if (!userEmail) {
      return NextResponse.json(
        { error: "userEmail is required" },
        { status: 400 }
      );
    }

    const [dbUser] = await db
      .select()
      .from(users)
      .where(eq(users.email, userEmail));

    if (!dbUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    if ((dbUser.credits ?? 0) <= 0) {
      return NextResponse.json(
        { error: "Not enough credits" },
        { status: 402 }
      );
    }

    const prompt = `A ${roomType} with ${designType} design. ${additionalReq}`;

    if (!replicate) {
      return NextResponse.json(
        { error: "Missing REPLICATE_API_TOKEN server env" },
        { status: 500 }
      );
    }

    const output = await replicate.run(
      "adirik/interior-design:76604baddc85b1b4616e1c6475eca080da339c8875bd4996705440484a6eac38",
      {
        input: {
          image: rawImageUrl,
          prompt,
        },
      }
    );

    const generatedImageUrl =
      // common: array of urls
      (Array.isArray(output) && output[0]) ||
      // some SDKs nest under .output
      (Array.isArray(output?.output) && output.output[0]) ||
      // string output
      (typeof output === "string" ? output : null) ||
      (typeof output?.output === "string" ? output.output : null) ||
      // url() method or url property
      (typeof output?.url === "function" ? output.url() : output?.url) ||
      (typeof output?.[0]?.url === "function" ? output[0].url() : output?.[0]?.url) ||
      null;

    if (!generatedImageUrl) {
      return NextResponse.json(
        {
          error: "Replicate did not return an image URL",
          replicateRaw: output ?? null,
        },
        { status: 502 }
      );
    }

    // Convert generated image URL to base64 (data URL)
    const imgRes = await fetch(generatedImageUrl);
    if (!imgRes.ok) {
      throw new Error(`Failed to fetch image for base64 conversion: ${imgRes.status}`);
    }
    const contentType = imgRes.headers.get("content-type") || "image/png";
    const arrayBuffer = await imgRes.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");
    const generatedImageBase64 = `data:${contentType};base64,${base64}`;

    // Persist the base64 image to Supabase Storage (service role required)
    if (!supabaseAdmin) {
      return NextResponse.json(
        { error: "Server storage client not configured" },
        { status: 500 }
      );
    }

    const extension = contentType.split("/")[1] || "png";
    const filePath = `generated/${Date.now()}_generated.${extension}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from(BUCKET_NAME)
      .upload(filePath, Buffer.from(arrayBuffer), {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `Failed to store generated image: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: publicData } = supabaseAdmin.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    const generatedImageStoredUrl = publicData?.publicUrl || null;

    // Save all details to database
    const [savedRecord] = await db
      .insert(roomRedesigns)
      .values({
        userEmail,
        roomType,
        designType,
        additionalReq,
        rawImageUrl,
        generatedImageUrl,
        generatedImageStoredUrl,
        generatedImageBase64,
      })
      .returning();

    // Deduct 1 credit
    const [updatedUser] = await db
      .update(users)
      .set({ credits: (dbUser.credits ?? 0) - 1 })
      .where(eq(users.id, dbUser.id))
      .returning();

    return NextResponse.json({
      ok: true,
      message: "Room redesign generated ✅",
      data: {
        roomType,
        designType,
        additionalReq,
        rawImageUrl,
        generatedImageUrl,
        generatedImageBase64,
        generatedImageStoredUrl,
        replicateRaw: output,
        record: savedRecord || null,
        creditsRemaining: updatedUser?.credits ?? (dbUser.credits ?? 0) - 1,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err?.message || "Server error" },
      { status: 500 }
    );
  }
}
