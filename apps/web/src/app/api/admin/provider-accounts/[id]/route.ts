import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@Create-and-manager-content-system/auth";
import prisma from "@Create-and-manager-content-system/db";

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

async function getAdminSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { session: null, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const userId =
    (session.user as any).id ?? (session.user as any).userId ?? (session.user as any).user_id;

  if (!userId || typeof userId !== "string") {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  const role = dbUser?.role;

  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    return {
      session: null,
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { session, error: null as NextResponse | null };
}

export async function PATCH(req: Request, { params }: RouteParams) {
  try {
    const { session, error } = await getAdminSession();
    if (!session) return error!;

    const { id } = await params;
    const body = (await req.json().catch(() => ({}))) as {
      providerUserId?: string;
    };

    const providerUserId = body.providerUserId?.trim();

    if (!providerUserId) {
      return NextResponse.json(
        { error: "providerUserId is required" },
        { status: 400 },
      );
    }

    const account = await prisma.providerAccount.findUnique({
      where: { id },
    });

    if (!account) {
      return NextResponse.json({ error: "ProviderAccount not found" }, { status: 404 });
    }

    const updated = await prisma.providerAccount.update({
      where: { id },
      data: { providerUserId },
    });

    return NextResponse.json({
      message: "Đã cập nhật Provider User ID",
      account: updated,
    });
  } catch (error) {
    console.error("Error in PATCH /api/admin/provider-accounts/[id]:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

