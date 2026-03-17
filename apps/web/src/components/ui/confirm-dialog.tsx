import * as React from "react";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

type ConfirmDialogVariant = "default" | "danger";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  variant?: ConfirmDialogVariant;
  icon?: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  loading = false,
  variant = "default",
  icon,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  const confirmClasses =
    variant === "danger"
      ? "bg-[#b91c1c] hover:bg-[#991b1b] text-white"
      : "bg-[#111827] hover:bg-[#020617] text-white";

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/40">
      <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-red-100 text-red-600">
            {icon ?? <AlertTriangle className="h-4 w-4" />}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
            {description && (
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{description}</div>
            )}
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 text-xs"
            disabled={loading}
            onClick={() => {
              if (loading) return;
              onCancel();
            }}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            size="sm"
            className={`h-8 text-xs ${confirmClasses}`}
            disabled={loading}
            onClick={() => {
              if (loading) return;
              onConfirm();
            }}
          >
            {loading && (
              <span className="mr-1 inline-flex h-3 w-3 animate-spin rounded-full border border-white/40 border-t-transparent" />
            )}
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

