import React from "react";
import Link from "next/link";
import { Users, FileText, Database, ShieldCheck } from "lucide-react";
import prisma from "@Create-and-manager-content-system/db";

export default async function AdminDashboardPage() {
  const [userCount, postCount, activeSubscriptionCount, planCount] =
    await Promise.all([
      prisma.user.count(),
      prisma.post.count(),
      prisma.subscription.count({
        where: { status: "ACTIVE" as any },
      }),
      prisma.plan.count(),
    ]);

  const cards = [
    {
      href: "/admin/users",
      icon: <Users className="w-5 h-5 text-[#8b3dff]" />,
      title: "Người dùng",
      description: "Xem danh sách, phân quyền và trạng thái tài khoản.",
      badge: `${userCount} người dùng`,
    },
    {
      href: "/admin/posts",
      icon: <FileText className="w-5 h-5 text-[#8b3dff]" />,
      title: "Bài viết",
      description: "Theo dõi các bài viết nháp, đã xuất bản và lịch sử.",
      badge: `${postCount} bài viết`,
    },
    {
      href: "/admin/accounts",
      icon: <Database className="w-5 h-5 text-[#8b3dff]" />,
      title: "Tài khoản liên kết",
      description: "Quản lý tài khoản LATE / mạng xã hội được kết nối.",
      badge: "Account, ProviderAccount",
    },
    {
      href: "/admin/subscriptions",
      icon: <ShieldCheck className="w-5 h-5 text-[#8b3dff]" />,
      title: "Đăng ký & gói",
      description: "Theo dõi số lượng đăng ký đang hoạt động theo từng gói.",
      badge: `${activeSubscriptionCount} đăng ký / ${planCount} gói`,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group rounded-xl border border-[#e2e4e7] bg-white p-4 shadow-sm hover:shadow-md transition-shadow hover:border-[#8b3dff]"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#f4f5ff]">
                {card.icon}
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#111827] group-hover:text-[#8b3dff]">
                    {card.title}
                  </h2>
                </div>
                <p className="text-xs text-[#6b7280]">{card.description}</p>
                <span className="inline-flex mt-2 items-center rounded-full bg-[#f3f4f6] px-2 py-0.5 text-[11px] font-medium text-[#4b5563]">
                  {card.badge}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-[#e2e4e7] bg-white p-4 lg:col-span-2">
          <h3 className="text-sm font-semibold text-[#111827] mb-1">
            Hoạt động gần đây
          </h3>
          <p className="text-xs text-[#6b7280] mb-4">
            Sau này có thể hiển thị log: tạo tài khoản mới, cập nhật vai trò,
            đăng bài thủ công từ trang `post-manual`, v.v.
          </p>
          <div className="rounded-lg border border-dashed border-[#e5e7eb] bg-[#f9fafb] px-4 py-8 text-center text-xs text-[#9ca3af]">
            Chưa có dữ liệu demo. Kết nối API / DB để lấy log hệ thống.
          </div>
        </div>

        <div className="rounded-xl border border-[#e2e4e7] bg-white p-4">
          <h3 className="text-sm font-semibold text-[#111827] mb-1">
            Truy cập nhanh
          </h3>
          <p className="text-xs text-[#6b7280] mb-4">
            Các lối tắt thường dùng cho việc vận hành.
          </p>
          <div className="space-y-2">
            <Link
              href="/post-manual"
              className="flex items-center justify-between rounded-lg border border-[#e5e7eb] px-3 py-2 text-xs text-[#111827] hover:border-[#8b3dff] hover:bg-[#f5f3ff]"
            >
              <span>Đăng bài thủ công</span>
              <span className="text-[11px] text-[#6b7280]">post-manual</span>
            </Link>
            <Link
              href="/post-manager"
              className="flex items-center justify-between rounded-lg border border-[#e5e7eb] px-3 py-2 text-xs text-[#111827] hover:border-[#8b3dff] hover:bg-[#f5f3ff]"
            >
              <span>Quản lý lịch đăng</span>
              <span className="text-[11px] text-[#6b7280]">post-manager</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

