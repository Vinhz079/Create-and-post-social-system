import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { headers } from "next/headers";

import prisma from "@Create-and-manager-content-system/db";
import { auth } from "@Create-and-manager-content-system/auth";

const LATE_API_BASE = process.env.NEXT_PUBLIC_LATE_API_BASE || "https://getlate.dev";

async function saveAccountResponse(data: any, platform: string) {
  try {
    const saveDir = join(process.cwd(), "public", "save");
    await mkdir(saveDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const accountId = data._id || data.id || data.accounts?.[0]?._id || "unknown";
    const filename = `account_${platform}_${accountId}_${timestamp}.json`;
    const filepath = join(saveDir, filename);

    // Save full response with all metadata
    const saveData = {
      platform,
      accountId,
      timestamp: new Date().toISOString(),
      fullResponse: data, // Save complete response from Late API
      // If data is accounts array, also save individual accounts
      accounts: data.accounts || (Array.isArray(data) ? data : [data]),
    };

    await writeFile(filepath, JSON.stringify(saveData, null, 2), "utf-8");
    console.log("Saved account response to:", filepath);
    return filepath;
  } catch (error) {
    console.error("Error saving account response:", error);
    return null;
  }
}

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
    
    // Log all params for debugging
    const allParams: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      allParams[key] = value;
    });
    console.log("=== Callback API ===");
    console.log("All query params:", allParams);

    const code = searchParams.get("code");
    const platform = searchParams.get("platform") || searchParams.get("state");
    const state = searchParams.get("state");

    if (!code) {
      return NextResponse.json(
        { error: "code parameter is required" },
        { status: 400 }
      );
    }

    // After OAuth callback, fetch accounts to get the new account
    const accountsUrl = `${LATE_API_BASE}/api/v1/accounts?profileId=${profileId}`;
    console.log("Fetching accounts after OAuth callback:", accountsUrl);
    
    const accountsResponse = await fetch(accountsUrl, {
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    if (!accountsResponse.ok) {
      const errorText = await accountsResponse.text();
      throw new Error(`Failed to fetch accounts after connection: ${errorText}`);
    }

    const accountsData = await accountsResponse.json();
    console.log("Fetched accounts data:", JSON.stringify(accountsData, null, 2));

    // Save full accounts response
    await saveAccountResponse(accountsData, "all_accounts");

    // Find new account if platform is provided
    let newAccount = null;
    if (platform) {
      newAccount = accountsData.accounts?.find(
        (acc: any) => acc.platform?.toLowerCase() === platform.toLowerCase()
      );
      
      if (newAccount) {
        // Save the specific new account data
        await saveAccountResponse(newAccount, platform);
        console.log(`Saved new ${platform} account:`, newAccount._id);
      } else {
        console.warn(`Could not find account for platform: ${platform}`);
        // Save the most recent account if platform not found
        if (accountsData.accounts && accountsData.accounts.length > 0) {
          const latestAccount = accountsData.accounts[accountsData.accounts.length - 1];
          await saveAccountResponse(latestAccount, platform || "unknown");
          newAccount = latestAccount;
        }
      }
    } else {
      // If no platform specified, save the most recent account
      if (accountsData.accounts && accountsData.accounts.length > 0) {
        const latestAccount = accountsData.accounts[accountsData.accounts.length - 1];
        await saveAccountResponse(latestAccount, latestAccount.platform || "unknown");
        newAccount = latestAccount;
      }
    }

    return NextResponse.json({
      success: true,
      account: newAccount,
      allAccounts: accountsData.accounts,
      message: `Successfully processed callback${platform ? ` for ${platform}` : ""}`,
    });
  } catch (error) {
    console.error("Error in callback:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Callback failed" },
      { status: 500 }
    );
  }
}

