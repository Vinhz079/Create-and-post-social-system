"use client";

import * as React from "react";
import { useState } from "react";
import { toast } from "sonner";

import type { AdminFeatureRow } from "./feature-table";
import { FeatureTable } from "./feature-table";
import { AdminFormModal } from "@/components/ui/admin-form-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface FeatureClientSectionProps {
  features: AdminFeatureRow[];
}

export function FeatureClientSection({ features }: FeatureClientSectionProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [editingFeature, setEditingFeature] = useState<AdminFeatureRow | null>(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [unit, setUnit] = useState("");
  const [isMetered, setIsMetered] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [featureToDeactivate, setFeatureToDeactivate] = useState<AdminFeatureRow | null>(null);

  const resetForm = () => {
    setCode("");
    setName("");
    setDescription("");
    setUnit("");
    setIsMetered(false);
  };

  const handleOpen = () => {
    setMode("create");
    setEditingFeature(null);
    resetForm();
    setOpen(true);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setOpen(false);
    setEditingFeature(null);
  };

  const handleConfirm = async () => {
    const trimmedCode = code.trim();
    const trimmedName = name.trim();

    if (!trimmedCode || !trimmedName) {
      toast.error("Vui lòng nhập đầy đủ Mã và Tên tính năng");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload = {
        code: trimmedCode,
        name: trimmedName,
        description: description.trim() || null,
        unit: isMetered ? unit.trim() || null : null,
        isMetered,
      };

      const url =
        mode === "edit" && editingFeature
          ? `/api/admin/features/${editingFeature.id}`
          : "/api/admin/features";

      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };

      if (!res.ok) {
        toast.error(
          data.error ||
            (mode === "edit" ? "Không thể cập nhật tính năng" : "Không thể tạo tính năng mới"),
        );
        return;
      }

      toast.success(
        data.message ||
          (mode === "edit" ? "Cập nhật tính năng thành công" : "Tạo tính năng mới thành công"),
      );
      setOpen(false);
      resetForm();

      // Reload lại dữ liệu để bảng cập nhật
      if (typeof window !== "undefined") {
        window.location.reload();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-[#111827]">
            Quản lý tính năng (Feature)
          </h2>
          <p className="text-sm text-[#6b7280]">
            Lấy dữ liệu từ bảng <code>features</code> — hiển thị mã, tên tính
            năng, mô tả và đơn vị tính.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            className="rounded-md bg-[#7c3aed] hover:bg-[#6d28d9] text-white"
            onClick={handleOpen}
          >
            + Thêm tính năng
          </Button>
        </div>
      </header>

      <FeatureTable
        features={features}
        onEdit={(feature) => {
          setMode("edit");
          setEditingFeature(feature);
          setCode(feature.code);
          setName(feature.name);
          setDescription(feature.description ?? "");
          setUnit(feature.unit ?? "");
          setIsMetered(feature.isMetered);
          setOpen(true);
        }}
        onDeactivate={(feature) => {
          setFeatureToDeactivate(feature);
          setConfirmOpen(true);
        }}
      />

      {features.length === 0 && (
        <p className="text-xs text-[#9ca3af]">
          Chưa có tính năng nào trong cơ sở dữ liệu.
        </p>
      )}

      <AdminFormModal
        open={open}
        title={mode === "edit" ? "Chỉnh sửa tính năng" : "Thêm tính năng mới"}
        description={
          mode === "edit"
            ? "Cập nhật thông tin cho tính năng hiện có."
            : "Điền thông tin cho tính năng mới. Các trường có dấu * là bắt buộc."
        }
        confirmLabel={mode === "edit" ? "Lưu thay đổi" : "Tạo tính năng"}
        cancelLabel="Hủy"
        loading={isSubmitting}
        onConfirm={handleConfirm}
        onClose={handleClose}
      >
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="feature-code" className="text-xs font-medium text-[#4b5563]">
              Mã tính năng *
            </Label>
            <Input
              id="feature-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="VD: POST_SCHEDULE"
              className="h-8 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="feature-name" className="text-xs font-medium text-[#4b5563]">
              Tên tính năng *
            </Label>
            <Input
              id="feature-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Lên lịch đăng bài"
              className="h-8 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="feature-description" className="text-xs font-medium text-[#4b5563]">
              Mô tả
            </Label>
            <textarea
              id="feature-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Mô tả chi tiết về tính năng này..."
              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2 text-sm text-[#111827] placeholder:text-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-transparent"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={isMetered}
                onCheckedChange={(checked) => setIsMetered(Boolean(checked))}
                id="feature-metered"
              />
              <Label
                htmlFor="feature-metered"
                className="text-xs font-medium text-[#4b5563] cursor-pointer"
              >
                Tính theo đơn vị (metered)
              </Label>
            </div>

            <div className="space-y-1.5 mt-2">
              <Label htmlFor="feature-unit" className="text-xs font-medium text-[#4b5563]">
                Đơn vị tính
              </Label>
              <Input
                id="feature-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="VD: lượt, bài viết, tài khoản..."
                className="h-8 text-sm"
                disabled={!isMetered}
              />
              <p className="text-[11px] text-[#9ca3af]">
                Chỉ cần nhập khi tính năng được giới hạn theo đơn vị (ví dụ: lượt, bài viết, tài khoản...).
              </p>
            </div>
          </div>
        </div>
      </AdminFormModal>
      {/* Confirm deactivate dialog */}
      <ConfirmDialog
        open={confirmOpen}
        title={
          featureToDeactivate?.isActive
            ? "Tắt tính năng này?"
            : "Khôi phục tính năng này?"
        }
        description={
          featureToDeactivate ? (
            <span>
              Tính năng <strong>{featureToDeactivate.name}</strong>{" "}
              {featureToDeactivate.isActive
                ? "sẽ bị đánh dấu là không hoạt động và không còn được dùng trong hệ thống."
                : "sẽ được bật lại và có thể được sử dụng trở lại trong hệ thống."}{" "}
              Bạn có chắc chắn muốn tiếp tục?
            </span>
          ) : null
        }
        confirmLabel={featureToDeactivate?.isActive ? "Tắt tính năng" : "Khôi phục tính năng"}
        cancelLabel="Hủy"
        loading={isSubmitting}
        variant={featureToDeactivate?.isActive ? "danger" : "default"}
        onCancel={() => {
          if (isSubmitting) return;
          setConfirmOpen(false);
          setFeatureToDeactivate(null);
        }}
        onConfirm={async () => {
          if (!featureToDeactivate) return;
          const nextActive = !featureToDeactivate.isActive;
          try {
            setIsSubmitting(true);
            const res = await fetch(`/api/admin/features/${featureToDeactivate.id}`, {
              method: "PATCH",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ isActive: nextActive }),
            });
            const data = (await res.json().catch(() => ({}))) as {
              message?: string;
              error?: string;
            };
            if (!res.ok) {
              toast.error(
                data.error ||
                  (nextActive ? "Không thể khôi phục tính năng" : "Không thể tắt tính năng"),
              );
              return;
            }
            toast.success(
              data.message ||
                (nextActive ? "Đã khôi phục tính năng" : "Đã tắt tính năng"),
            );
            setConfirmOpen(false);
            setFeatureToDeactivate(null);
            if (typeof window !== "undefined") {
              window.location.reload();
            }
          } finally {
            setIsSubmitting(false);
          }
        }}
      />
    </div>
  );
}

