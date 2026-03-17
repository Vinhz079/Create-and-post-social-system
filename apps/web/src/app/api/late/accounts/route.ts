import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { headers } from "next/headers";

import prisma from "@Create-and-manager-content-system/db";
import { auth } from "@Create-and-manager-content-system/auth";

const LATE_API_BASE = process.env.NEXT_PUBLIC_LATE_API_BASE || "https://getlate.dev";
const LATE_API_KEY = process.env.LATE_API_KEY;

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const apiKey = LATE_API_KEY;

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
      console.error("Missing Late configuration for current user:", {
        hasApiKey: !!apiKey,
        hasProfileId: !!profileId,
        userId,
      });
      return NextResponse.json(
        { error: "Late profile not found for current user or LATE_API_KEY is missing" },
        { status: 500 },
      );
    }

    const url = `${LATE_API_BASE}/api/v1/accounts?profileId=${profileId}`;
    console.log("=== GET /api/late/accounts ===");
    console.log("Profile ID used:", profileId);
    console.log("Fetching accounts from:", url);

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    let response: Response;
    try {
      response = await fetch(url, {
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeoutId);
    }

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `Failed to fetch accounts: ${response.status} ${response.statusText}`;
      
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.message || errorJson.error || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }

      console.error("Late API error:", {
        status: response.status,
        statusText: response.statusText,
        error: errorMessage,
      });

      return NextResponse.json(
        { error: errorMessage },
        { status: response.status }
      );
    }

    const data = await response.json();
    console.log(`Fetched ${data.accounts?.length || 0} accounts for profileId: ${profileId}`);
    if (data.accounts && data.accounts.length > 0) {
      console.log("First account profileId:", data.accounts[0].profileId?._id || data.accounts[0].profileId);
    }

    // Save full accounts response for debugging
    try {
      const saveDir = join(process.cwd(), "public", "save");
      await mkdir(saveDir, { recursive: true });
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
      const filename = `accounts_${profileId}_${timestamp}.json`;
      const filepath = join(saveDir, filename);
      await writeFile(filepath, JSON.stringify(data, null, 2), "utf-8");
      console.log("Saved accounts response to:", filepath);
    } catch (saveError) {
      console.error("Error saving accounts response:", saveError);
      // Don't fail the request if saving fails
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching accounts:", error);
    
    let errorMessage = "Failed to fetch accounts";
    if (error instanceof Error) {
      if (error.name === "AbortError" || error.message.includes("timeout")) {
        errorMessage = "Request timeout. Vui lòng thử lại.";
      } else if (error.message.includes("fetch")) {
        errorMessage = "Không thể kết nối đến Late API. Vui lòng kiểm tra kết nối mạng.";
      } else {
        errorMessage = error.message;
      }
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

