import { NextRequest, NextResponse } from "next/server";

const LATE_API_BASE = process.env.NEXT_PUBLIC_LATE_API_BASE || "https://getlate.dev";
const LATE_API_KEY = process.env.LATE_API_KEY;

const INSTAGRAM_MIN_RATIO = 4 / 5; // 0.8 (4:5 portrait)
const INSTAGRAM_MAX_RATIO = 1.91; // ~1.91:1 landscape

async function presignLateMedia(
  apiKey: string,
  payload: { filename: string; contentType: string; size?: number },
): Promise<{ uploadUrl: string; publicUrl: string }> {
  const response = await fetch(`${LATE_API_BASE}/api/v1/media/presign`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.text().catch(() => "");
    throw new Error(`Late presign failed: ${response.status} ${response.statusText} ${error}`);
  }

  const data = await response.json();
  if (!data?.uploadUrl || !data?.publicUrl) {
    throw new Error("Late presign returned invalid response");
  }

  return { uploadUrl: data.uploadUrl, publicUrl: data.publicUrl };
}

async function uploadBytesToLate(
  apiKey: string,
  bytes: Buffer,
  opts: { filename: string; contentType: string },
): Promise<string> {
  const { uploadUrl, publicUrl } = await presignLateMedia(apiKey, {
    filename: opts.filename,
    contentType: opts.contentType,
    size: bytes.byteLength,
  });

  const putRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": opts.contentType,
      "Content-Length": String(bytes.byteLength),
    },
    body: new Uint8Array(bytes),
  });

  if (!putRes.ok) {
    const errText = await putRes.text().catch(() => "");
    throw new Error(`Late upload failed: ${putRes.status} ${putRes.statusText} ${errText}`);
  }

  return publicUrl;
}

async function readImageBytesFromUrl(url: string): Promise<Buffer> {
  const trimmed = (url || "").trim();
  if (!trimmed) throw new Error("Empty image URL");

  // Hỗ trợ data URL nếu cần
  if (trimmed.startsWith("data:")) {
    const match = trimmed.match(/^data:([^;]+);base64,(.*)$/);
    if (!match) {
      throw new Error("Invalid data URL format (expected base64)");
    }
    return Buffer.from(match[2], "base64");
  }

  const res = await fetch(trimmed);
  if (!res.ok) {
    throw new Error(`Failed to fetch image: ${res.status} ${res.statusText}`);
  }
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}

async function ensureInstagramImageAspectAndUpload(
  apiKey: string,
  imageUrl: string,
): Promise<string> {
  const sharp = (await import("sharp")).default;

  const inputBytes = await readImageBytesFromUrl(imageUrl);
  const rotated = sharp(inputBytes, { failOn: "none" }).rotate();
  const meta = await rotated.metadata();
  const width = meta.width;
  const height = meta.height;

  if (!width || !height) {
    throw new Error("Cannot read image dimensions");
  }

  const ratio = width / height;
  if (ratio >= INSTAGRAM_MIN_RATIO && ratio <= INSTAGRAM_MAX_RATIO) {
    // Tỉ lệ đã hợp lệ, chỉ cần upload lại lên Late để có publicUrl ổn định
    const publicUrl = await uploadBytesToLate(apiKey, inputBytes, {
      filename: `instagram-preview-${Date.now()}-${Math.random().toString(16).slice(2)}.jpg`,
      contentType: "image/jpeg",
    });
    return publicUrl;
  }

  let extractLeft = 0;
  let extractTop = 0;
  let extractWidth = width;
  let extractHeight = height;

  if (ratio < INSTAGRAM_MIN_RATIO) {
    // Quá dọc: crop trên/dưới
    extractHeight = Math.floor(width / INSTAGRAM_MIN_RATIO);
    extractTop = Math.max(0, Math.floor((height - extractHeight) / 2));
  } else if (ratio > INSTAGRAM_MAX_RATIO) {
    // Quá ngang: crop hai bên
    extractWidth = Math.floor(height * INSTAGRAM_MAX_RATIO);
    extractLeft = Math.max(0, Math.floor((width - extractWidth) / 2));
  }

  extractWidth = Math.max(1, Math.min(extractWidth, width - extractLeft));
  extractHeight = Math.max(1, Math.min(extractHeight, height - extractTop));

  const outputBytes = await rotated
    .extract({ left: extractLeft, top: extractTop, width: extractWidth, height: extractHeight })
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();

  const publicUrl = await uploadBytesToLate(apiKey, outputBytes, {
    filename: `instagram-preview-${Date.now()}-${Math.random().toString(16).slice(2)}.jpg`,
    contentType: "image/jpeg",
  });

  return publicUrl;
}

export async function POST(request: NextRequest) {
  try {
    if (!LATE_API_KEY) {
      return NextResponse.json(
        { error: "Server is not configured for Instagram media processing" },
        { status: 500 },
      );
    }

    const body = await request.json().catch(() => ({}));
    const imageUrl = typeof body?.imageUrl === "string" ? body.imageUrl.trim() : "";

    if (!imageUrl) {
      return NextResponse.json({ error: "Missing imageUrl" }, { status: 400 });
    }

    const publicUrl = await ensureInstagramImageAspectAndUpload(LATE_API_KEY, imageUrl);

    return NextResponse.json({ url: publicUrl });
  } catch (error) {
    console.error("Error generating Instagram preview from URL:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate Instagram preview" },
      { status: 500 },
    );
  }
}

