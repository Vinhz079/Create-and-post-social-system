import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import prisma from "@Create-and-manager-content-system/db";
import { auth } from "@Create-and-manager-content-system/auth";

const LATE_API_BASE = process.env.NEXT_PUBLIC_LATE_API_BASE || "https://getlate.dev";
const LATE_API_KEY = process.env.LATE_API_KEY;

export async function POST(_request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    if (!LATE_API_KEY) {
      console.error("[Late] Missing LATE_API_KEY");
      return NextResponse.json(
        { error: "LATE_API_KEY must be set in environment variables" },
        { status: 500 },
      );
    }

    // Nếu đã có ProviderAccount cho user này thì trả về luôn
    const userWithProviderAccounts = await prisma.user.findUnique({
      where: { id: userId },
      include: { providerAccounts: true },
    });

    const existing = userWithProviderAccounts?.providerAccounts[0] ?? null;

    if (existing) {
      return NextResponse.json({
        profileId: existing.providerUserId,
        providerAccountId: existing.id,
        created: false,
      });
    }

    const profileName =
      session.user.name || session.user.email || `User ${session.user.id}`;

    const response = await fetch(`${LATE_API_BASE}/api/v1/profiles`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LATE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: profileName,
        description: `Profile cho user ${session.user.email ?? session.user.id}`,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[Late] Failed to create profile:", response.status, response.statusText, errorText);
      return NextResponse.json(
        { error: "Failed to create Late profile" },
        { status: 500 },
      );
    }

    const data: any = await response.json();
    // Late API trả về dạng:
    // { message: "...", profile: { _id: "699ec8...", ... } }
    const profileId =
      data?.profile?._id ??
      data?._id ??
      data?.profileId ??
      data?.providerUserId;

    if (!profileId || typeof profileId !== "string") {
      console.error("[Late] Profile response missing profile _id", data);
      return NextResponse.json(
        { error: "Invalid Late profile response" },
        { status: 500 },
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        providerAccounts: {
          create: {
            providerUserId: profileId,
            // provider sẽ dùng default LATE, createdAt/updatedAt do DB/prisma handle
          },
        },
      },
      include: { providerAccounts: true },
    });

    const providerAccount = updatedUser.providerAccounts.find(
      (account) => account.providerUserId === profileId,
    );

    return NextResponse.json({
      profileId,
      providerAccountId: providerAccount?.id ?? "",
      created: true,
    });
  } catch (error) {
    console.error("[Late] Error ensuring profile:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}


