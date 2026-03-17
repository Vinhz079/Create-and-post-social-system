"use client";

import * as React from "react";
import { useState } from "react";
import { toast } from "sonner";

import type { AdminPlanRow } from "./plans-table";
import { PlansTable } from "./plans-table";
import { AdminFormModal } from "@/components/ui/admin-form-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface PlansClientSectionProps {
  plans: AdminPlanRow[];
  features: {
    id: string;
    code: string;
    name: string;
    isMetered: boolean;
    unit: string;
  }[];
  planFeaturesByPlanId: Record<
    string,
    {
      featureId: string;
      limitValue: number | null;
      limitInterval: LimitInterval | null;
      isVisible: boolean;
      sortOrder: number;
    }[]
  >;
}

type BillingCycle = "MONTHLY" | "YEARLY";
type LimitInterval = "DAY" | "MONTH" | "YEAR" | "TOTAL";

type PlanFeatureRow = {
  id: string;
  featureId: string;
  limitValue: string;
  limitInterval: LimitInterval | "";
  isVisible: boolean;
};

export function PlansClientSection({
  plans,
  features,
  planFeaturesByPlanId,
}: PlansClientSectionProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"create" | "edit">("create");
  const [editingPlan, setEditingPlan] = useState<AdminPlanRow | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("MONTHLY");
  const [trialDays, setTrialDays] = useState("");
  const [note, setNote] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [planToToggle, setPlanToToggle] = useState<AdminPlanRow | null>(null);

  const [planFeatures, setPlanFeatures] = useState<PlanFeatureRow[]>([]);

  const resetForm = () => {
    setCode("");
    setName("");
    setPrice("");
    setBillingCycle("MONTHLY");
    setTrialDays("");
    setNote("");
    setPlanFeatures([]);
  };

  const handleOpen = () => {
    setMode("create");
    setEditingPlan(null);
    resetForm();
    setOpen(true);
  };

  const handleClose = () => {
    if (isSubmitting) return;
    setOpen(false);
    setEditingPlan(null);
  };

  const handleConfirm = async () => {
    const trimmedCode = code.trim();
    const trimmedName = name.trim();
    const trimmedPrice = price.trim();
    const trimmedTrialDays = trialDays.trim();

    try {
      if (!trimmedCode || !trimmedName || !trimmedPrice) {
        toast.error("Vui lòng nhập đầy đủ Mã gói, Tên gói và Giá");
        return;
      }

      const parsedPrice = Number.parseInt(trimmedPrice, 10);
      if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
        toast.error("Giá gói không hợp lệ");
        return;
      }

      let parsedTrialDays = 0;
      if (trimmedTrialDays) {
        const value = Number.parseInt(trimmedTrialDays, 10);
        if (!Number.isFinite(value) || value < 0) {
          toast.error("Số ngày dùng thử không hợp lệ");
          return;
        }
        parsedTrialDays = value;
      }

      const validPlanFeatures = planFeatures
        .filter((row) => row.featureId)
        .map((row, index) => {
          const parsedLimit =
            row.limitValue.trim() === "" ? null : Number.parseInt(row.limitValue.trim(), 10);

          if (
            row.limitValue.trim() !== "" &&
            (!Number.isFinite(parsedLimit!) || parsedLimit! < 0)
          ) {
            throw new Error(`Giới hạn cho tính năng thứ ${index + 1} không hợp lệ`);
          }

          return {
            featureId: row.featureId,
            limitValue: parsedLimit,
            limitInterval: row.limitInterval || null,
            isVisible: row.isVisible,
            sortOrder: index,
          };
        })
        .filter(
          (row, index, self) =>
            self.findIndex((r) => r.featureId === row.featureId) === index,
        );

      setIsSubmitting(true);

      const payload = {
        code: trimmedCode,
        name: trimmedName,
        price: parsedPrice,
        billingCycle,
        trialDays: parsedTrialDays,
        description: note.trim() || null,
        planFeatures: validPlanFeatures,
      };

      const url =
        mode === "edit" && editingPlan ? `/api/admin/plans/${editingPlan.id}` : "/api/admin/plans";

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
            (mode === "edit" ? "Không thể cập nhật gói" : "Không thể tạo gói mới"),
        );
        return;
      }

      toast.success(
        data.message || (mode === "edit" ? "Cập nhật gói thành công" : "Tạo gói mới thành công"),
      );
      setOpen(false);
      resetForm();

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
            Quản lý gói (Plan)
          </h2>
          <p className="text-sm text-[#6b7280]">
            Lấy dữ liệu từ bảng <code>plans</code> — hiển thị mã gói, tên, giá, trạng
            thái, số ngày dùng thử, ghi chú và ngày tạo.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            className="rounded-md bg-[#7c3aed] hover:bg-[#6d28d9] text-white"
            onClick={handleOpen}
          >
            + Thêm gói
          </Button>
        </div>
      </header>

      <PlansTable
        plans={plans}
        onEdit={(plan) => {
          setMode("edit");
          setEditingPlan(plan);
          setCode(plan.code);
          setName(plan.name);
          setPrice(plan.price.toString());
          setTrialDays(plan.trialDays ? plan.trialDays.toString() : "");
          setNote(plan.note ?? "");
          const existing = planFeaturesByPlanId[plan.id] ?? [];
          setPlanFeatures(
            existing.map((pf) => ({
              id: crypto.randomUUID(),
              featureId: pf.featureId,
              limitValue: pf.limitValue != null ? pf.limitValue.toString() : "",
              limitInterval: pf.limitInterval ?? "",
              isVisible: pf.isVisible,
            })),
          );
          setOpen(true);
        }}
        onToggleActive={(plan) => {
          setPlanToToggle(plan);
          setConfirmOpen(true);
        }}
      />

      {plans.length === 0 && (
        <p className="text-xs text-[#9ca3af]">Chưa có gói nào trong cơ sở dữ liệu.</p>
      )}

      <AdminFormModal
        open={open}
        title={mode === "edit" ? "Chỉnh sửa gói" : "Thêm gói mới"}
        description={
          mode === "edit"
            ? "Cập nhật thông tin cho gói hiện có."
            : "Điền thông tin cho gói mới. Các trường có dấu * là bắt buộc."
        }
        confirmLabel={mode === "edit" ? "Lưu thay đổi" : "Tạo gói"}
        cancelLabel="Hủy"
        loading={isSubmitting}
        onConfirm={handleConfirm}
        onClose={handleClose}
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="plan-code" className="text-xs font-medium text-[#4b5563]">
              Mã gói *
            </Label>
            <Input
              id="plan-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="VD: BASIC, PRO_MONTHLY"
              className="h-8 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="plan-name" className="text-xs font-medium text-[#4b5563]">
              Tên gói *
            </Label>
            <Input
              id="plan-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Gói Cơ bản, Gói Pro"
              className="h-8 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="plan-price" className="text-xs font-medium text-[#4b5563]">
                Giá (VND) *
              </Label>
              <Input
                id="plan-price"
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="VD: 199000"
                className="h-8 text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#4b5563]">Chu kỳ thanh toán</Label>
              <div className="flex items-center gap-3 text-xs text-[#4b5563]">
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="billing-cycle"
                    value="MONTHLY"
                    checked={billingCycle === "MONTHLY"}
                    onChange={() => setBillingCycle("MONTHLY")}
                    className="h-3 w-3"
                  />
                  <span>Tháng</span>
                </label>
                <label className="inline-flex items-center gap-1 cursor-pointer">
                  <input
                    type="radio"
                    name="billing-cycle"
                    value="YEARLY"
                    checked={billingCycle === "YEARLY"}
                    onChange={() => setBillingCycle("YEARLY")}
                    className="h-3 w-3"
                  />
                  <span>Năm</span>
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="plan-trial" className="text-xs font-medium text-[#4b5563]">
                Số ngày dùng thử
              </Label>
              <Input
                id="plan-trial"
                type="number"
                min={0}
                value={trialDays}
                onChange={(e) => setTrialDays(e.target.value)}
                placeholder="VD: 7, 14, 30..."
                className="h-8 text-sm"
              />
              <p className="text-[11px] text-[#9ca3af]">
                Để trống nếu gói không có thời gian dùng thử.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="plan-note" className="text-xs font-medium text-[#4b5563]">
              Ghi chú / Mô tả
            </Label>
            <textarea
              id="plan-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Mô tả chi tiết về gói, quyền lợi, lưu ý..."
              className="w-full rounded-md border border-[#e5e7eb] px-3 py-2 text-sm text-[#111827] placeholder:text-[#9ca3af] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-transparent"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-xs font-medium text-[#4b5563]">
                  Tính năng trong gói
                </Label>
                <p className="text-[11px] text-[#9ca3af]">
                  Chọn các tính năng đã có để gán vào gói này. Bấm dấu cộng để thêm dòng.
                </p>
              </div>
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="h-7 w-7 text-[#4b5563] border-dashed border-[#d1d5db]"
                onClick={() =>
                  setPlanFeatures((prev) => [
                    ...prev,
                    {
                      id: crypto.randomUUID(),
                      featureId: "",
                      limitValue: "",
                      limitInterval: "",
                      isVisible: true,
                    },
                  ])
                }
              >
                +
              </Button>
            </div>

            {planFeatures.length > 0 && (
              <div className="space-y-2 rounded-md border border-dashed border-[#e5e7eb] bg-[#f9fafb] p-2 max-h-64 overflow-y-auto">
                {planFeatures.map((row, index) => (
                  <div
                    key={row.id}
                    className="grid grid-cols-1 md:grid-cols-[2fr,1fr,1fr,auto] gap-2 items-end border-b last:border-b-0 border-[#e5e7eb] pb-2 last:pb-0"
                  >
                    <div className="space-y-1">
                      <Label className="text-[11px] text-[#6b7280]">
                        Tính năng #{index + 1}
                      </Label>
                      <select
                        className="h-8 w-full rounded-md border border-[#e5e7eb] bg-white px-2 text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-transparent"
                        value={row.featureId}
                        onChange={(e) => {
                          const value = e.target.value;
                          setPlanFeatures((prev) =>
                            prev.map((item) =>
                              item.id === row.id ? { ...item, featureId: value } : item,
                            ),
                          );
                        }}
                      >
                        <option value="">-- Chọn tính năng --</option>
                        {features.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.code} - {f.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px] text-[#6b7280]">
                        Giới hạn (nếu có)
                      </Label>
                      <Input
                        type="number"
                        min={0}
                        className="h-8 text-xs"
                        value={row.limitValue}
                        onChange={(e) => {
                          const value = e.target.value;
                          setPlanFeatures((prev) =>
                            prev.map((item) =>
                              item.id === row.id ? { ...item, limitValue: value } : item,
                            ),
                          );
                        }}
                      />
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[11px] text-[#6b7280]">
                        Chu kỳ giới hạn
                      </Label>
                      <select
                        className="h-8 w-full rounded-md border border-[#e5e7eb] bg-white px-2 text-xs text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-transparent"
                        value={row.limitInterval}
                        onChange={(e) => {
                          const value = e.target.value as LimitInterval | "";
                          setPlanFeatures((prev) =>
                            prev.map((item) =>
                              item.id === row.id ? { ...item, limitInterval: value } : item,
                            ),
                          );
                        }}
                      >
                        <option value="">-- Không giới hạn / tổng --</option>
                        <option value="DAY">Theo ngày</option>
                        <option value="MONTH">Theo tháng</option>
                        <option value="YEAR">Theo năm</option>
                        <option value="TOTAL">Tổng</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2 justify-end">
                      <label className="inline-flex items-center gap-1 text-[11px] text-[#4b5563] cursor-pointer">
                        <input
                          type="checkbox"
                          className="h-3 w-3"
                          checked={row.isVisible}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setPlanFeatures((prev) =>
                              prev.map((item) =>
                                item.id === row.id ? { ...item, isVisible: checked } : item,
                              ),
                            );
                          }}
                        />
                        <span>Hiển thị</span>
                      </label>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="h-6 w-6 text-[#9ca3af] hover:text-[#b91c1c]"
                        onClick={() =>
                          setPlanFeatures((prev) => prev.filter((item) => item.id !== row.id))
                        }
                      >
                        ×
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </AdminFormModal>

      <ConfirmDialog
        open={confirmOpen}
        title={
          planToToggle?.isActive ? "Tắt gói này?" : "Khôi phục gói này?"
        }
        description={
          planToToggle ? (
            <span>
              Gói <strong>{planToToggle.name}</strong>{" "}
              {planToToggle.isActive
                ? "sẽ bị đánh dấu là không hoạt động và không thể được chọn trong hệ thống."
                : "sẽ được bật lại và có thể được sử dụng trở lại trong hệ thống."}{" "}
              Bạn có chắc chắn muốn tiếp tục?
            </span>
          ) : null
        }
        confirmLabel={planToToggle?.isActive ? "Tắt gói" : "Khôi phục gói"}
        cancelLabel="Hủy"
        loading={isSubmitting}
        variant={planToToggle?.isActive ? "danger" : "default"}
        onCancel={() => {
          if (isSubmitting) return;
          setConfirmOpen(false);
          setPlanToToggle(null);
        }}
        onConfirm={async () => {
          if (!planToToggle) return;
          const nextActive = !planToToggle.isActive;
          try {
            setIsSubmitting(true);
            const res = await fetch(`/api/admin/plans/${planToToggle.id}`, {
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
                  (nextActive ? "Không thể khôi phục gói" : "Không thể tắt gói"),
              );
              return;
            }
            toast.success(
              data.message ||
                (nextActive ? "Đã khôi phục gói" : "Đã tắt gói"),
            );
            setConfirmOpen(false);
            setPlanToToggle(null);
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

