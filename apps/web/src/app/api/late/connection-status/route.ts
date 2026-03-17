import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import prisma from "@Create-and-manager-content-system/db";
import { auth } from "@Create-and-manager-content-system/auth";

const LATE_API_BASE = process.env.NEXT_PUBLIC_LATE_API_BASE || "https://getlate.dev";

export async function GET(request: NextRequest) {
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

    const searchParams = request.nextUrl.searchParams;
    const platform = searchParams.get("platform");

    // Check webhook events first
    const webhookUrl = new URL("/api/webhook/late", request.url);
    if (platform) webhookUrl.searchParams.append("platform", platform);
    webhookUrl.searchParams.append("profileId", profileId);

    try {
      const webhookResponse = await fetch(webhookUrl.toString(), {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (webhookResponse.ok) {
        const webhookData = await webhookResponse.json();
        if (webhookData.events && webhookData.events.length > 0) {
          // Found webhook event, return success
          const latestEvent = webhookData.events[0];
          return NextResponse.json({
            success: true,
            connected: true,
            source: "webhook",
            platform: latestEvent.platform,
            accountId: latestEvent.accountId,
            username: latestEvent.username,
            displayName: latestEvent.displayName,
            timestamp: latestEvent.timestamp,
          });
        }
      }
    } catch (err) {
      console.warn("Error checking webhook events:", err);
    }

    // Fallback: Check accounts from Late API
    const accountsUrl = `${LATE_API_BASE}/api/v1/accounts?profileId=${profileId}`;
    const accountsResponse = await fetch(accountsUrl, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    if (!accountsResponse.ok) {
      return NextResponse.json(
        { error: "Failed to fetch accounts" },
        { status: accountsResponse.status }
      );
    }

    const accountsData = await accountsResponse.json();
    const accounts = accountsData.accounts || [];

    // If platform specified, filter by platform
    let filteredAccounts = accounts;
    if (platform) {
      filteredAccounts = accounts.filter(
        (acc: any) => acc.platform?.toLowerCase() === platform.toLowerCase()
      );
    }

    return NextResponse.json({
      success: true,
      connected: filteredAccounts.length > 0,
      source: "api",
      accounts: filteredAccounts,
      count: filteredAccounts.length,
    });
  } catch (error) {
    console.error("Error checking connection status:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to check connection status" },
      { status: 500 }
    );
  }
}

