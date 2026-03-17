import React from "react";
import { headers } from "next/headers";

import { auth } from "@Create-and-manager-content-system/auth";
import prisma from "@Create-and-manager-content-system/db";

import { UsersTable } from "./users-table";

export default async function AdminUsersPage() {
  const rawUsers = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  // Chuẩn hóa thời gian về string cố định (vi-VN) ngay trên server
  const users = rawUsers.map((u) => ({
    ...u,
    createdAt: u.createdAt.toLocaleString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }),
  }));

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-[#111827]">
            Quản lý người dùng
          </h2>
          <p className="text-sm md:text-base text-[#6b7280]">
            Dựa trên model <code>User</code> với <code>UserRole</code> và{" "}
            <code>UserStatus</code> trong Prisma.
          </p>
        </div>
      </header>

      <div className="rounded-xl border border-[#e2e4e7] bg-white overflow-hidden">
        <UsersTable users={users} currentUserId={session?.user?.id ?? null} />
      </div>
    </div>
  );
}

