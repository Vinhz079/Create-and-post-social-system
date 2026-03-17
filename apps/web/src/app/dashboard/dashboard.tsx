"use client";

import { useQuery } from "@tanstack/react-query";

import { authClient } from "@/lib/auth-client";
import { trpc } from "@/utils/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function Dashboard({ session }: { session: typeof authClient.$Infer.Session }) {
  const privateData = useQuery(trpc.privateData.queryOptions());
  const me = useQuery(trpc.me.queryOptions());

  const userFromDb = me.data;
  const user = session.user;

  return (
    <div className="space-y-6">
      {/* Nội dung chính */}
      <div className="w-full">
        {/* Thông tin người dùng */}
        <Card className="w-full bg-white/80 backdrop-blur-sm border-slate-100 shadow-sm rounded-2xl">
          <CardHeader>
            <CardTitle>Thông tin người dùng</CardTitle>
            <CardDescription>
              Các trường thông tin cơ bản của tài khoản hiện tại.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <div>
                <dt className="text-slate-500">Họ tên</dt>
                <dd className="font-medium text-slate-900">
                  {userFromDb?.name || user.name || "Chưa cập nhật"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Email</dt>
                <dd className="font-medium text-slate-900">
                  {userFromDb?.email || user.email || "Chưa cập nhật"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Múi giờ</dt>
                <dd className="font-medium text-slate-900">
                  {userFromDb?.timezone || (user as any).timezone || "Chưa thiết lập"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Ngôn ngữ</dt>
                <dd className="font-medium text-slate-900">
                  {userFromDb?.language || (user as any).language || (user as any).locale || "Chưa thiết lập"}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
