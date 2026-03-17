"use client";

import { X } from "lucide-react";

interface DisconnectConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    platformName: string;
    displayName: string;
    isDisconnecting?: boolean;
}

export function DisconnectConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    platformName,
    displayName,
    isDisconnecting = false,
}: DisconnectConfirmModalProps) {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-[200] bg-black/50 flex items-center justify-center p-4"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose();
                }
            }}
        >
            <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-[#e2e4e7] overflow-hidden">
                <div className="px-4 py-3 border-b border-[#e2e4e7] flex items-center justify-between">
                    <h3 className="text-base font-semibold text-[#111827]">
                        Xác nhận ngắt kết nối
                    </h3>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-full hover:bg-[#f4f5f7] transition-colors"
                        disabled={isDisconnecting}
                    >
                        <X size={18} />
                    </button>
                </div>
                <div className="p-4 space-y-3">
                    <p className="text-sm text-[#4b5563]">
                        Bạn có chắc chắn muốn ngắt kết nối tài khoản <span className="font-semibold text-[#111827]">{platformName}</span> (<span className="font-medium">{displayName}</span>)?
                    </p>
                    <p className="text-xs text-[#6b7280]">
                        Lưu ý: Sau khi ngắt kết nối, bạn sẽ không thể đăng bài lên tài khoản này từ hệ thống cho đến khi kết nối lại.
                    </p>
                </div>
                <div className="px-4 py-3 border-t border-[#e2e4e7] flex items-center justify-end gap-2">
                    <button
                        onClick={onClose}
                        className="px-4 py-1.5 rounded-md border border-[#e2e4e7] text-sm font-medium hover:bg-[#f4f5f7] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={isDisconnecting}
                    >
                        Hủy
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-4 py-1.5 rounded-md bg-[#ef4444] text-white text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={isDisconnecting}
                    >
                        {isDisconnecting ? "Đang ngắt..." : "Ngắt kết nối"}
                    </button>
                </div>
            </div>
        </div>
    );
}
