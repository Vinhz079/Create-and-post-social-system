import React from "react";
import prisma from "@Create-and-manager-content-system/db";

export default async function AdminHistoryPage() {
  const rawHistories = await prisma.subscriptionHistory.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      user: {
        select: { email: true },
      },
      plan: {
        select: { name: true, code: true },
      },
      payment: {
        select: { id: true },
      },
    },
  });

  const histories = rawHistories.map((h) => ({
    ...h,
    startedAt: h.startedAt.toLocaleString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }),
    createdAt: h.createdAt.toLocaleString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }),
    endedAt: h.endedAt
      ? h.endedAt.toLocaleString("vi-VN", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      : null,
  }));

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-[#111827]">
            Lịch sử gói (Subscription History)
          </h2>
          <p className="text-sm text-[#6b7280]">
            Lấy dữ liệu từ bảng <code>subscription_histories</code>.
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
                  Gói
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Loại thay đổi
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Bắt đầu hiệu lực
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Kết thúc hiệu lực
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Lý do kết thúc
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Thanh toán liên quan
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Thời điểm ghi nhận
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {histories.map((h) => (
                <tr key={h.id} className="hover:bg-[#f9fafb]">
                  <td className="px-4 py-2 text-[#111827] whitespace-nowrap">
                    {h.user?.email ?? h.userId}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    <span className="inline-flex items-center gap-1">
                      <span>{h.plan?.name ?? h.planId}</span>
                      {h.plan?.code && (
                        <span className="inline-flex rounded-full bg-[#eef2ff] px-1.5 py-0.5 text-[10px] text-[#4f46e5]">
                          {h.plan.code}
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-2 whitespace-nowrap">
                    <span className="inline-flex rounded-full bg-[#e5e7eb] px-2 py-0.5 text-[11px] text-[#374151]">
                      {h.changeType}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    <span className="text-[11px]">{h.startedAt}</span>
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {h.endedAt ? (
                      <span className="text-[11px]">{h.endedAt}</span>
                    ) : (
                      <span className="text-[11px] text-[#9ca3af]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {h.endReason ?? "—"}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {h.payment ? h.payment.id : h.relatedPaymentId ?? "—"}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {h.createdAt}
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

