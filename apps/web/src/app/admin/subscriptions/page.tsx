import React from "react";
import prisma from "@Create-and-manager-content-system/db";

export default async function AdminSubscriptionsPage() {
  const subscriptions = await prisma.subscription.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      user: {
        select: { email: true },
      },
      plan: {
        select: { name: true, code: true },
      },
    },
  });

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-[#111827]">
            Đăng ký (Subscriptions)
          </h2>
          <p className="text-sm text-[#6b7280]">
            Lấy dữ liệu từ bảng <code>subscriptions</code>, kèm thông tin user
            và plan.
          </p>
        </div>
      </header>

      <div className="rounded-xl border border-[#e2e4e7] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gradient-to-r from-[#7c3aed] to-[#8b5cf6] text-white">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Người dùng
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Gói đăng ký
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Trạng thái
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Ngày bắt đầu
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Bắt đầu chu kỳ hiện tại
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Kết thúc chu kỳ hiện tại
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Ngày kết thúc
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Lý do kết thúc
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Ngày tạo
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {subscriptions.map((sub) => (
                <tr key={sub.id} className="hover:bg-[#f9fafb]">
                  <td className="px-4 py-2 text-[#111827] whitespace-nowrap">
                    {sub.user?.email ?? sub.userId}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {sub.plan?.name ?? sub.planId}
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        sub.status === "ACTIVE"
                          ? "bg-[#dcfce7] text-[#166534]"
                          : sub.status === "CANCEL_AT_PERIOD_END"
                            ? "bg-[#fef3c7] text-[#92400e]"
                            : sub.status === "PAST_DUE"
                              ? "bg-[#fee2e2] text-[#b91c1c]"
                              : "bg-[#e5e7eb] text-[#374151]"
                      }`}
                    >
                      {sub.status}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {sub.startedAt.toLocaleString("vi-VN")}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {sub.currentPeriodStart.toLocaleString("vi-VN")}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {sub.currentPeriodEnd.toLocaleString("vi-VN")}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {sub.endedAt ? sub.endedAt.toLocaleString("vi-VN") : "—"}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {sub.endReason ?? "—"}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {sub.createdAt.toLocaleString("vi-VN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

