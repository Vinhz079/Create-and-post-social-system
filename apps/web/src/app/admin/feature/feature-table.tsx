"use client";

import * as React from "react";
import { useMemo, useState } from "react";
import { Search, Tag, FileText, Ruler, CalendarClock, BadgeCheck, Ban, Pencil, Trash2, RotateCcw } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface AdminFeatureRow {
  id: string;
  code: string;
  name: string;
  description: string;
  unit: string;
  isMetered: boolean;
  isActive: boolean;
  createdAt: string;
}

interface FeatureTableProps {
  features: AdminFeatureRow[];
  onEdit?: (feature: AdminFeatureRow) => void;
  onDeactivate?: (feature: AdminFeatureRow) => void;
}

export function FeatureTable({ features, onEdit, onDeactivate }: FeatureTableProps) {
  const [search, setSearch] = useState("");

  const normalizedSearch = search.trim().toLowerCase();

  const filteredFeatures = useMemo(() => {
    if (!normalizedSearch) return features;

    return features.filter((feature) => {
      const haystack = [feature.code, feature.name, feature.description, feature.unit, feature.createdAt]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedSearch);
    });
  }, [features, normalizedSearch]);

  return (
    <div className="rounded-xl border border-[#e2e4e7] bg-white overflow-hidden">
      {/* Toolbar */}
      <div className="border-b border-[#e5e7eb] bg-[#f9fafb] px-4 py-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-col gap-2 md:flex-row md:items-center">
            <div className="w-full md:w-72">
              <label className="mb-1 block text-xs md:text-sm font-medium uppercase tracking-wide text-[#6b7280]">
                Tìm kiếm
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9ca3af]" />
                <Input
                  placeholder="Mã, tên tính năng hoặc đơn vị tính..."
                  value={search}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                    setSearch(event.target.value)
                  }
                  className="pl-7 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="mt-1 flex items-center justify-between gap-2 md:mt-6 md:justify-end">
            <span className="inline-flex items-center rounded-full bg-white px-3 py-1.5 text-xs md:text-sm font-medium text-[#4b5563] shadow-sm ring-1 ring-[#e5e7eb]">
              <span className="mr-1 h-1.5 w-1.5 rounded-full bg-[#10b981]" />
              {filteredFeatures.length} / {features.length} tính năng
            </span>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full text-[13px] md:text-sm">
          <thead className="bg-gradient-to-r from-[#7c3aed] to-[#8b5cf6] text-white">
            <tr>
              <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                Mã
              </th>
              <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                Tên tính năng
              </th>
              <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                Mô tả
              </th>
              <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                Đơn vị tính
              </th>
              <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                Trạng thái
              </th>
              <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                Ngày tạo
              </th>
              <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap text-right">
                Hành động
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e7eb]">
            {filteredFeatures.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-8 text-center text-[13px] text-[#6b7280]"
                >
                  Không tìm thấy tính năng nào phù hợp với từ khóa hiện tại.
                </td>
              </tr>
            ) : (
              filteredFeatures.map((feature) => {
                return (
                  <tr key={feature.id} className="hover:bg-[#f9fafb]">
                    {/* Mã */}
                    <td className="px-4 py-2 text-[#111827] font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <Tag className="w-3 h-3 text-[#9ca3af]" />
                        {feature.code}
                      </span>
                    </td>

                    {/* Tên tính năng */}
                    <td className="px-4 py-2 text-[#111827] font-semibold">
                      <span className="inline-flex items-center gap-1">
                        <FileText className="w-3 h-3 text-[#9ca3af]" />
                        {feature.name}
                      </span>
                    </td>

                    {/* Mô tả */}
                    <td className="px-4 py-2 text-[#4b5563] max-w-xs">
                      <span className="line-clamp-2 break-words">
                        {feature.description || "—"}
                      </span>
                    </td>

                    {/* Đơn vị tính */}
                    <td className="px-4 py-2 text-[#4b5563]">
                      {feature.unit ? (
                        <span className="inline-flex items-center gap-1">
                          <Ruler className="w-3 h-3 text-[#9ca3af]" />
                          {feature.unit}
                        </span>
                      ) : (
                        <span className="text-[#9ca3af]">—</span>
                      )}
                    </td>

                    {/* Trạng thái */}
                    <td className="px-4 py-2">
                      {feature.isActive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#dcfce7] px-2 py-0.5 text-[11px] font-medium text-[#166534]">
                          <BadgeCheck className="w-3 h-3" />
                          ACTIVE
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#fee2e2] px-2 py-0.5 text-[11px] font-medium text-[#b91c1c]">
                          <Ban className="w-3 h-3" />
                          INACTIVE
                        </span>
                      )}
                    </td>

                    {/* Ngày tạo */}
                    <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="w-3 h-3 text-[#9ca3af]" />
                        {feature.createdAt}
                      </span>
                    </td>

                    {/* Hành động */}
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          className="h-7 w-7 border-[#e5e7eb] text-[#4b5563] hover:text-[#111827]"
                          onClick={() => onEdit?.(feature)}
                        >
                          <Pencil className="w-3 h-3" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="outline"
                          className={
                            feature.isActive
                              ? "h-7 w-7 border-[#fee2e2] text-[#b91c1c] bg-[#fef2f2] hover:bg-[#fee2e2]"
                              : "h-7 w-7 border-[#d1fae5] text-[#065f46] bg-[#ecfdf5] hover:bg-[#d1fae5]"
                          }
                          onClick={() => onDeactivate?.(feature)}
                        >
                          {feature.isActive ? (
                            <Trash2 className="w-3 h-3" />
                          ) : (
                            <RotateCcw className="w-3 h-3" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
