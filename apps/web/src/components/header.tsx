"use client";
import Image from "next/image";
import Link from "next/link";

import UserMenu from "./user-menu";
import { authClient } from "@/lib/auth-client";

export default function Header() {
  const { data: session, isPending } = authClient.useSession();

  const links = [
    { to: "/post-manual", label: "Đăng bài", active: false },
    { to: "/pricing", label: "Bảng giá", active: false },
    { to: "/post-manager", label: "Quản lý bài đăng", active: false },
  ] as const;

  return (
    <header className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4 md:px-20 lg:px-40 bg-white dark:bg-slate-950">
      <Link href="/" className="flex items-center gap-3">
        <Image
          src="/images/logo.png"
          alt="Social Manager"
          width={80}
          height={80}
          className="h-10 w-10 object-contain dark:brightness-110 shrink-0"
          priority
        />
        <h2 className="text-slate-900 dark:text-white text-xl font-black leading-tight tracking-tight">
          Social Manager
        </h2>
      </Link>
      <div className="hidden md:flex flex-1 justify-end gap-10 items-center">
        <nav className="flex items-center gap-8">
          {links.map(({ to, label, active }) => (
            <Link
              key={to}
              href={to as any}
              className={`text-sm font-semibold transition-colors ${
                active
                  ? "text-primary"
                  : "text-slate-600 dark:text-slate-300 hover:text-primary"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex gap-3">
          {isPending ? (
            <div className="flex gap-3">
              <div className="h-10 w-[100px] rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
              <div className="h-10 w-[100px] rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            </div>
          ) : session ? (
            <UserMenu />
          ) : (
            <>
              <Link
                href="/login"
                className="flex min-w-[100px] cursor-pointer items-center justify-center rounded-xl h-10 px-5 bg-[#8b3dff] text-primary-foreground text-sm font-bold transition-transform active:scale-95 hover:opacity-90"
              >
                Đăng nhập
              </Link>
              <Link
                href="/login"
                className="flex min-w-[100px] cursor-pointer items-center justify-center rounded-xl h-10 px-5 border border-slate-200 dark:border-slate-700 bg-transparent text-slate-900 dark:text-white text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
