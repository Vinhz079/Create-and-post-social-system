import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { headers } from "next/headers";

import prisma from "@Create-and-manager-content-system/db";
import { auth } from "@Create-and-manager-content-system/auth";

const LATE_API_BASE = process.env.NEXT_PUBLIC_LATE_API_BASE || "https://getlate.dev";

async function saveConnectResponse(data: any, platform: string) {
  try {
    const saveDir = join(process.cwd(), "public", "save");
    await mkdir(saveDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const accountId = data.accountId || data._id || data.id || data.account?._id || "unknown";
    const filename = `connect_${platform}_${accountId}_${timestamp}.json`;
    const filepath = join(saveDir, filename);

    // Save full response with all metadata
    const saveData = {
      platform,
      accountId,
      timestamp: new Date().toISOString(),
      requestUrl: `${LATE_API_BASE}/api/v1/connect/${platform}`,
      fullResponse: data, // Save complete response from Late API
    };

    await writeFile(filepath, JSON.stringify(saveData, null, 2), "utf-8");
    console.log("Saved connect response to:", filepath);
    return filepath;
  } catch (error) {
    console.error("Error saving connect response:", error);
    // Don't throw, just log - we don't want to fail the request if saving fails
    return null;
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ platform: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const apiKey = process.env.LATE_API_KEY;

    const providerAccount = await prisma.providerAccount.findFirst({
      where: {
        userId,
        provider: "LATE",
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const profileId = providerAccount?.providerUserId;

    if (!apiKey || !profileId) {
      return NextResponse.json(
        { error: "Late profile not found for current user or LATE_API_KEY is missing" },
        { status: 500 },
      );
    }

    const { platform } = await params;
    const searchParams = request.nextUrl.searchParams;
    const redirectUrl = searchParams.get("redirect_url");

    if (!redirectUrl) {
      return NextResponse.json(
        { error: "redirect_url is required" },
        { status: 400 }
      );
    }

    const url = `${LATE_API_BASE}/api/v1/connect/${platform}?profileId=${profileId}&redirect_url=${encodeURIComponent(redirectUrl)}`;
    console.log("=== GET /api/late/connect ===");
    console.log("Profile ID used:", profileId);
    console.log("Connecting platform:", url);

    const response = await fetch(url, {
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to connect platform: ${error}`);
    }

    const data = await response.json();

    // Log full response for debugging
    console.log("=== Full Connect Response ===");
    console.log(JSON.stringify(data, null, 2));

    // Save connect response to file (includes full response)
    await saveConnectResponse(data, platform);

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error connecting platform:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to connect platform" },
      { status: 500 }
    );
  }
}

