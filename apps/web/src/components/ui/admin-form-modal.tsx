"use client";

import * as React from "react";
import { X } from "lucide-react";

import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type AdminFormModalProps = {
  open: boolean;
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  children: React.ReactNode;
};

export function AdminFormModal({
  open,
  title,
  description,
  confirmLabel = "Lưu",
  cancelLabel = "Hủy",
  loading = false,
  onConfirm,
  onClose,
  children,
}: AdminFormModalProps) {
  if (!open) return null;

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget && !loading) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={handleBackdropClick}
    >
      <Card className="w-full max-w-lg max-h-[90vh] flex flex-col bg-white rounded-2xl shadow-xl border border-[#e5e7eb]">
        <CardHeader className="flex flex-row items-center justify-between border-b pb-3">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold text-[#111827]">{title}</CardTitle>
            {description && (
              <div className="text-xs text-[#6b7280]">{description}</div>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={loading}
            className="h-7 w-7 text-[#6b7280]"
          >
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto py-4 space-y-3">
          {children}
        </CardContent>

        <CardFooter className="justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={loading}
            className="h-8 text-xs"
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onConfirm}
            disabled={loading}
            className="h-8 px-4 text-xs bg-[#111827] text-white hover:bg-[#020617]"
          >
            {loading && (
              <span className="mr-1 inline-flex h-3 w-3 animate-spin rounded-full border border-white/40 border-t-transparent" />
            )}
            {confirmLabel}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

