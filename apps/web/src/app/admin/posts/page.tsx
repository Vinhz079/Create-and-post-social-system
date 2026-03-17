import React from "react";
import prisma from "@Create-and-manager-content-system/db";
import { PostsTable } from "./posts-table";

export default async function AdminPostsPage() {
  const posts = await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      status: true,
      deletedAt: true,
      user: {
        select: {
          name: true,
          email: true,
        },
      },
      originalContent: true,
      createdAt: true,
      platforms: {
        select: {
          platform: true,
          status: true,
        },
      },
    },
  });

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-[#111827]">
            Quản lý bài viết
          </h2>
          <p className="text-sm text-[#6b7280]">
            Đồng bộ với logic lưu draft / publish từ trang{" "}
            <code>post-manual</code> và <code>post-manager</code>.
          </p>
        </div>
      </header>

      <PostsTable posts={posts} />
    </div>
  );
}

