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

  // Lấy userId một cách an toàn từ session (tùy implementation của better-auth)
  const userId =
    (session.user as any).id ?? (session.user as any).userId ?? (session.user as any).user_id;

  if (!userId || typeof userId !== "string") {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  // Đọc role trực tiếp từ database để tránh phụ thuộc vào payload session tùy biến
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
    const { action } = (await req.json()) as { action?: string };

    if (!action) {
      return NextResponse.json({ error: "Missing action" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.id === session.user.id) {
      return NextResponse.json(
        { error: "Không thể thao tác trên chính tài khoản của bạn" },
        { status: 400 },
      );
    }

    if (user.role === "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Không thể thay đổi tài khoản SUPER_ADMIN" },
        { status: 400 },
      );
    }

    if (action === "toggleRole") {
      const nextRole = user.role === "ADMIN" ? "USER" : "ADMIN";

      const updated = await prisma.user.update({
        where: { id },
        data: { role: nextRole },
      });

      return NextResponse.json({
        message:
          nextRole === "ADMIN"
            ? "Đã cấp quyền ADMIN cho người dùng"
            : "Đã gỡ quyền ADMIN của người dùng",
        user: updated,
      });
    }

    if (action === "suspend") {
      const updated = await prisma.user.update({
        where: { id },
        data: { status: "SUSPENDED" },
      });

      return NextResponse.json({
        message: "Đã tạm khóa (suspend) tài khoản người dùng",
        user: updated,
      });
    }

    if (action === "ban") {
      const updated = await prisma.user.update({
        where: { id },
        data: { status: "BANNED" },
      });

      return NextResponse.json({
        message: "Đã khóa (ban) tài khoản người dùng",
        user: updated,
      });
    }

    if (action === "unban") {
      const updated = await prisma.user.update({
        where: { id },
        data: { status: "ACTIVE" },
      });

      return NextResponse.json({
        message: "Đã mở khóa tài khoản người dùng",
        user: updated,
      });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error("Error in PATCH /api/admin/users/[id]:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function DELETE(_req: Request, { params }: RouteParams) {
  try {
    const { session, error } = await getAdminSession();
    if (!session) return error!;

    const { id } = await params;

    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.id === session.user.id) {
      return NextResponse.json(
        { error: "Bạn không thể xóa chính mình" },
        { status: 400 },
      );
    }

    if (user.role === "SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Không thể xóa tài khoản SUPER_ADMIN" },
        { status: 400 },
      );
    }

    // Soft delete: đánh dấu DELETED thay vì xóa hẳn
    const updated = await prisma.user.update({
      where: { id },
      data: { status: "DELETED" },
    });

    return NextResponse.json({
      message: "Đã xóa (deactivate) người dùng",
      user: updated,
    });
  } catch (error) {
    console.error("Error in DELETE /api/admin/users/[id]:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

