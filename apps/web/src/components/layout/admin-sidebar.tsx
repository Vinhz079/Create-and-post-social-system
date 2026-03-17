"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  Database,
  Layers3,
  History,
  CreditCard,
  Settings,
  Puzzle,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  {
    href: "/admin",
    label: "Tổng quan",
    icon: <LayoutDashboard className="w-4 h-4" />,
  },
  {
    href: "/admin/users",
    label: "Người dùng",
    icon: <Users className="w-4 h-4" />,
  },
  {
    href: "/admin/posts",
    label: "Bài viết",
    icon: <FileText className="w-4 h-4" />,
  },
  {
    href: "/admin/accounts",
    label: "Tài khoản liên kết",
    icon: <Database className="w-4 h-4" />,
  },
  {
    href: "/admin/feature",
    label: "Tính năng",
    icon: <Puzzle className="w-4 h-4" />,
  },
  {
    href: "/admin/plans",
    label: "Các gói",
    icon: <Layers3 className="w-4 h-4" />,
  },
  {
    href: "/admin/subscriptions",
    label: "Đăng ký",
    icon: <CreditCard className="w-4 h-4" />,
  },
  {
    href: "/admin/feature-usage",
    label: "Số lượng sử dụng",
    icon: <Layers3 className="w-4 h-4" />,
  },
  {
    href: "/admin/subscription-usage-cache",
    label: "Cache usage",
    icon: <Database className="w-4 h-4" />,
  },
  {
    href: "/admin/history",
    label: "Lịch sử gói",
    icon: <History className="w-4 h-4" />,
  },
  {
    href: "/admin/payments",
    label: "Thanh toán",
    icon: <CreditCard className="w-4 h-4" />,
  },
  {
    href: "/admin/settings",
    label: "Cấu hình",
    icon: <Settings className="w-4 h-4" />,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-50 border-r border-[#e2e4e7] bg-white flex flex-col py-4">
      <div className="px-4 mb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-white transition-colors"
        >
          <img
            src="/images/logo.png"
            alt="Logo"
            className="w-8 h-8 rounded-lg object-contain"
          />
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-[#111827]">
              Content Manager
            </span>
            <span className="text-[11px] text-[#6b7280]">Khu vực Admin</span>
          </div>
        </Link>
      </div>

      <nav className="flex-1 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname?.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href as any}
              className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-colors ${isActive
                  ? "bg-white text-[#8b3dff] border border-[#e2e4e7] shadow-sm font-semibold"
                  : "text-[#4b5563] hover:text-[#111827] hover:bg-white/60"
                }`}
            >
              <span className="shrink-0">{item.icon}</span>
              <span className="truncate text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

