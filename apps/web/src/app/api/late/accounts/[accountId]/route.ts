import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@Create-and-manager-content-system/auth";

const LATE_API_BASE = process.env.NEXT_PUBLIC_LATE_API_BASE || "https://getlate.dev";
const LATE_API_KEY = process.env.LATE_API_KEY;

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ accountId: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { accountId } = await params;
    const apiKey = LATE_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "LATE_API_KEY is missing" },
        { status: 500 },
      );
    }

    const url = `${LATE_API_BASE}/api/v1/accounts/${accountId}`;
    console.log(`=== DELETE /api/late/accounts/${accountId} ===`);

    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `Failed to disconnect account: ${response.status} ${response.statusText}`;
      
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.message || errorJson.error || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }

      return NextResponse.json(
        { error: errorMessage },
        { status: response.status }
      );
    }

    return NextResponse.json({ message: "Successfully disconnected account" });
  } catch (error) {
    console.error("Error disconnecting account:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to disconnect account" },
      { status: 500 }
    );
  }
}
