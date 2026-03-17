import { auth } from "@Create-and-manager-content-system/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import Header from "@/components/header";

import Dashboard from "./dashboard";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-slate-50 text-slate-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
          <div className="mb-6 md:mb-8">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
              Bảng điều khiển
            </h1>
            <p className="mt-2 text-sm md:text-base text-slate-600">
              Tổng quan nhanh về tài khoản và hoạt động của bạn.
            </p>
          </div>

          <Dashboard session={session} />
        </div>
      </main>
    </>
  );
}
