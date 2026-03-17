import { NextRequest, NextResponse } from "next/server";

const LATE_API_BASE = process.env.NEXT_PUBLIC_LATE_API_BASE || "https://getlate.dev";
const LATE_API_KEY = process.env.LATE_API_KEY;

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.LATE_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "LATE_API_KEY must be set in environment variables" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { filename, contentType, size } = body;

    if (!filename || !contentType) {
      return NextResponse.json(
        { error: "filename and contentType are required" },
        { status: 400 }
      );
    }

    const presignPayload: { filename: string; contentType: string; size?: number } = {
      filename,
      contentType,
    };

    if (size) {
      presignPayload.size = size;
    }

    const url = `${LATE_API_BASE}/api/v1/media/presign`;
    console.log("=== POST /api/late/media/presign ===");
    console.log("Request payload:", JSON.stringify(presignPayload, null, 2));

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(presignPayload),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("Late API presign error:", error);
      throw new Error(`Failed to get presigned URL: ${error}`);
    }

    const data = await response.json();
    console.log("Presigned URL received:", {
      uploadUrl: data.uploadUrl ? "✓" : "✗",
      publicUrl: data.publicUrl ? "✓" : "✗",
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error getting presigned URL:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to get presigned URL" },
      { status: 500 }
    );
  }
}

