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
    (session.user as any).id ??
    (session.user as any).userId ??
    (session.user as any).user_id;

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
      code?: string;
      name?: string;
      description?: string | null;
      unit?: string | null;
      isMetered?: boolean;
      isActive?: boolean;
    };

    const data: {
      code?: string;
      name?: string;
      description?: string | null;
      unit?: string | null;
      isMetered?: boolean;
      isActive?: boolean;
    } = {};

    if (typeof body.code === "string") data.code = body.code.trim();
    if (typeof body.name === "string") data.name = body.name.trim();
    if (typeof body.description === "string" || body.description === null) {
      data.description = body.description?.trim() || null;
    }
    if (typeof body.unit === "string" || body.unit === null) {
      data.unit = body.unit?.trim() || null;
    }
    if (typeof body.isMetered === "boolean") data.isMetered = body.isMetered;
    if (typeof body.isActive === "boolean") data.isActive = body.isActive;

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "No fields to update" },
        { status: 400 },
      );
    }

    try {
      const feature = await prisma.feature.update({
        where: { id },
        data,
      });

      return NextResponse.json(
        {
          message: "Đã cập nhật tính năng thành công",
          feature,
        },
        { status: 200 },
      );
    } catch (err: any) {
      if (err?.code === "P2002") {
        return NextResponse.json(
          { error: "Mã tính năng đã tồn tại. Vui lòng chọn mã khác." },
          { status: 409 },
        );
      }
      throw err;
    }
  } catch (error) {
    console.error("Error in PATCH /api/admin/features/[id]:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

