"use client";

import { X } from "lucide-react";
import type { LateAccount } from "@/types/late";

interface PostConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  selectedAccounts: LateAccount[];
  isSubmitting?: boolean;
}

export function PostConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  selectedAccounts,
  isSubmitting = false,
}: PostConfirmModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[150] bg-black/50 flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-[#e2e4e7]">
        <div className="px-4 py-3 border-b border-[#e2e4e7] flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#111827]">
            Xác nhận đăng bài
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-[#f4f5f7] transition-colors"
            disabled={isSubmitting}
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-4 max-h-[60vh] overflow-y-auto space-y-3">
          <p className="text-sm text-[#4b5563]">
            Bạn chuẩn bị đăng bài với nội dung hiện tại lên các tài khoản sau:
          </p>
          <ul className="mt-1 space-y-1 text-sm text-[#111827]">
            {selectedAccounts.map((acc) => {
              const platform = acc.platform || "unknown";
              const name = acc.displayName || acc.username || acc._id || "Không rõ";
              return (
                <li
                  key={acc._id || `${platform}-${name}`}
                  className="flex items-center justify-between"
                >
                  <span className="font-medium capitalize">{platform}</span>
                  <span className="text-xs text-[#6b7280] ml-2 truncate max-w-[60%]">
                    {name}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-[#6b7280]">
            Hãy kiểm tra kỹ trước khi xác nhận. Bài viết sẽ được gửi đi ngay lập tức.
          </p>
        </div>
        <div className="px-4 py-3 border-t border-[#e2e4e7] flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-md border border-[#e2e4e7] text-sm font-medium hover:bg-[#f4f5f7] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isSubmitting}
          >
            Hủy
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-1.5 rounded-md bg-[#8b3dff] text-white text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Đang đăng..." : "Xác nhận đăng"}
          </button>
        </div>
      </div>
    </div>
  );
}

