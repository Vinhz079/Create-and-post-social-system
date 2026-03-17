import { NextRequest, NextResponse } from "next/server";
import { createHmac } from "crypto";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

const LATE_WEBHOOK_SECRET = process.env.LATE_WEBHOOK_SECRET || "";

// In-memory store for recent webhook events (for polling)
// In production, you might want to use Redis or database
const webhookEvents = new Map<string, {
  event: string;
  platform: string;
  accountId: string;
  profileId: string;
  username?: string;
  displayName?: string;
  timestamp: number;
  data: any;
}>();

// Clean up old events (older than 5 minutes)
setInterval(() => {
  const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
  for (const [key, event] of webhookEvents.entries()) {
    if (event.timestamp < fiveMinutesAgo) {
      webhookEvents.delete(key);
    }
  }
}, 60000); // Run cleanup every minute

async function saveWebhookEvent(data: any, eventType: string) {
  try {
    const saveDir = join(process.cwd(), "public", "save");
    await mkdir(saveDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const filename = `webhook_${eventType}_${timestamp}.json`;
    const filepath = join(saveDir, filename);

    const saveData = {
      eventType,
      timestamp: new Date().toISOString(),
      fullResponse: data,
    };

    await writeFile(filepath, JSON.stringify(saveData, null, 2), "utf-8");
    console.log("Saved webhook event to:", filepath);
    return filepath;
  } catch (error) {
    console.error("Error saving webhook event:", error);
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get("x-late-signature");
    const body = await request.json();

    console.log("=== Webhook Received ===");
    console.log("Signature:", signature);
    console.log("Event:", body.event);
    console.log("Body:", JSON.stringify(body, null, 2));

    // Verify signature if secret is configured
    if (LATE_WEBHOOK_SECRET && signature) {
      const bodyString = JSON.stringify(body);
      const hmac = createHmac("sha256", LATE_WEBHOOK_SECRET)
        .update(bodyString)
        .digest("hex");

      if (hmac !== signature) {
        console.error("Invalid webhook signature");
        return NextResponse.json(
          { error: "Invalid signature" },
          { status: 401 }
        );
      }
      console.log("Signature verified successfully");
    }

    // Save webhook event to file
    await saveWebhookEvent(body, body.event || "unknown");

    // Handle account.connected event
    if (body.event === "account.connected") {
      const accountId = body.accountId || body.account?._id || body.data?.accountId;
      const platform = body.platform || body.data?.platform;
      const profileId = body.profileId || body.data?.profileId;
      const username = body.username || body.data?.username;
      const displayName = body.displayName || body.data?.displayName;

      console.log("Account connected:", {
        platform,
        username,
        displayName,
        accountId,
        profileId,
      });

      // Store event in memory for polling (keyed by accountId or profileId)
      const eventKey = accountId || `${platform}-${Date.now()}`;
      webhookEvents.set(eventKey, {
        event: "account.connected",
        platform: platform || "unknown",
        accountId: accountId || "",
        profileId: profileId || "",
        username,
        displayName,
        timestamp: Date.now(),
        data: body,
      });

      // Also store by profileId for easier lookup
      if (profileId) {
        webhookEvents.set(`profile-${profileId}`, {
          event: "account.connected",
          platform: platform || "unknown",
          accountId: accountId || "",
          profileId,
          username,
          displayName,
          timestamp: Date.now(),
          data: body,
        });
      }
    }

    // Always return 200 to acknowledge receipt
    return NextResponse.json({ success: true, received: true });
  } catch (error) {
    console.error("Error processing webhook:", error);
    // Still return 200 to prevent Late from retrying
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Webhook processing failed" },
      { status: 200 }
    );
  }
}

// GET endpoint to retrieve webhook events (for polling)
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const profileId = searchParams.get("profileId");
    const accountId = searchParams.get("accountId");
    const platform = searchParams.get("platform");

    // Find matching events
    const matchingEvents: any[] = [];

    for (const [key, event] of webhookEvents.entries()) {
      let matches = true;

      if (profileId && event.profileId !== profileId) {
        matches = false;
      }
      if (accountId && event.accountId !== accountId) {
        matches = false;
      }
      if (platform && event.platform.toLowerCase() !== platform.toLowerCase()) {
        matches = false;
      }

      if (matches) {
        matchingEvents.push({
          event: event.event,
          platform: event.platform,
          accountId: event.accountId,
          profileId: event.profileId,
          username: event.username,
          displayName: event.displayName,
          timestamp: event.timestamp,
        });
      }
    }

    // Sort by timestamp (newest first)
    matchingEvents.sort((a, b) => b.timestamp - a.timestamp);

    return NextResponse.json({
      success: true,
      events: matchingEvents,
      count: matchingEvents.length,
    });
  } catch (error) {
    console.error("Error retrieving webhook events:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to retrieve events" },
      { status: 500 }
    );
  }
}

