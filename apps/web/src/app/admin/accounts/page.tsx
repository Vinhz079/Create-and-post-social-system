import React from "react";
import prisma from "@Create-and-manager-content-system/db";
import { ProviderAccountsTable } from "./provider-accounts-table";

export default async function AdminAccountsPage() {
  const providerAccounts = await prisma.providerAccount.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      provider: true,
      providerUserId: true,
      user: {
        select: { name: true, email: true },
      },
      createdAt: true,
    },
  });

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-[#111827]">
            Tài khoản liên kết
          </h2>
          <p className="text-sm text-[#6b7280]">
            Dựa trên model <code>Account</code> và <code>ProviderAccount</code>{" "}
            để theo dõi kết nối LATE / mạng xã hội.
          </p>
        </div>
      </header>

      <div className="rounded-xl border border-[#e2e4e7] bg-white overflow-hidden">
        <ProviderAccountsTable accounts={providerAccounts} />
      </div>
    </div>
  );
}

