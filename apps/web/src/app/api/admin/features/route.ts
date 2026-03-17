import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@Create-and-manager-content-system/auth";
import prisma from "@Create-and-manager-content-system/db";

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

export async function POST(req: Request) {
  try {
    const { session, error } = await getAdminSession();
    if (!session) return error!;

    const body = (await req.json().catch(() => ({}))) as {
      code?: string;
      name?: string;
      description?: string | null;
      unit?: string | null;
      isMetered?: boolean;
    };

    const code = body.code?.trim();
    const name = body.name?.trim();
    const description = body.description?.trim() || null;
    const unit = body.unit?.trim() || null;
    const isMetered = Boolean(body.isMetered);

    if (!code || !name) {
      return NextResponse.json(
        { error: "Mã và tên tính năng là bắt buộc" },
        { status: 400 },
      );
    }

    try {
      const feature = await prisma.feature.create({
        data: {
          code,
          name,
          description,
          unit,
          isMetered,
        },
      });

      return NextResponse.json(
        {
          message: "Đã tạo tính năng mới thành công",
          feature,
        },
        { status: 201 },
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
    console.error("Error in POST /api/admin/features:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

