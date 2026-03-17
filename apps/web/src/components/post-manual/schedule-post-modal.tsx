"use client";

import React, { useState, useMemo } from "react";
import { X, Calendar, Clock, Globe, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import type { LateAccount } from "@/types/late";

interface SchedulePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (scheduledFor: Date, timezone: string) => void;
  selectedAccounts: LateAccount[];
  isSubmitting?: boolean;
}

// Common timezones list
const TIMEZONES = [
  { value: "Asia/Ho_Chi_Minh", label: "Asia/Ho_Chi_Minh (GMT+7)" },
  { value: "Asia/Bangkok", label: "Asia/Bangkok (GMT+7)" },
  { value: "Asia/Singapore", label: "Asia/Singapore (GMT+8)" },
  { value: "Asia/Hong_Kong", label: "Asia/Hong_Kong (GMT+8)" },
  { value: "Asia/Tokyo", label: "Asia/Tokyo (GMT+9)" },
  { value: "Asia/Seoul", label: "Asia/Seoul (GMT+9)" },
  { value: "Asia/Shanghai", label: "Asia/Shanghai (GMT+8)" },
  { value: "Asia/Dubai", label: "Asia/Dubai (GMT+4)" },
  { value: "Asia/Kolkata", label: "Asia/Kolkata (GMT+5:30)" },
  { value: "Europe/London", label: "Europe/London (GMT+0)" },
  { value: "Europe/Paris", label: "Europe/Paris (GMT+1)" },
  { value: "Europe/Berlin", label: "Europe/Berlin (GMT+1)" },
  { value: "America/New_York", label: "America/New_York (GMT-5)" },
  { value: "America/Chicago", label: "America/Chicago (GMT-6)" },
  { value: "America/Denver", label: "America/Denver (GMT-7)" },
  { value: "America/Los_Angeles", label: "America/Los_Angeles (GMT-8)" },
  { value: "Australia/Sydney", label: "Australia/Sydney (GMT+10)" },
  { value: "Australia/Melbourne", label: "Australia/Melbourne (GMT+10)" },
];

export function SchedulePostModal({
  isOpen,
  onClose,
  onConfirm,
  selectedAccounts,
  isSubmitting = false,
}: SchedulePostModalProps) {
  // Default to 1 hour from now
  const defaultDate = new Date();
  defaultDate.setHours(defaultDate.getHours() + 1);
  defaultDate.setMinutes(0);
  defaultDate.setSeconds(0);
  defaultDate.setMilliseconds(0);

  const [selectedDate, setSelectedDate] = useState(
    defaultDate.toISOString().split("T")[0]
  );
  const [selectedTime, setSelectedTime] = useState(
    defaultDate.toTimeString().slice(0, 5)
  );
  const [selectedTimezone, setSelectedTimezone] = useState("Asia/Ho_Chi_Minh");

  if (!isOpen) return null;

  // Calculate scheduled date and check if it's too close
  const scheduledDate = useMemo(() => {
    const [year, month, day] = selectedDate.split("-").map(Number);
    const [hours, minutes] = selectedTime.split(":").map(Number);
    const date = new Date();
    date.setFullYear(year, month - 1, day);
    date.setHours(hours, minutes, 0, 0);
    return date;
  }, [selectedDate, selectedTime]);

  // Check if scheduled time is less than 30 minutes from now
  const isTooClose = useMemo(() => {
    const now = new Date();
    const diffInMs = scheduledDate.getTime() - now.getTime();
    const diffInMinutes = diffInMs / (1000 * 60);
    return diffInMinutes > 0 && diffInMinutes < 30;
  }, [scheduledDate]);

  const handleConfirm = () => {
    // Validate that the scheduled time is in the future
    if (scheduledDate <= new Date()) {
      toast.error("Vui lòng chọn thời gian trong tương lai");
      return;
    }

    onConfirm(scheduledDate, selectedTimezone);
  };

  // Get minimum date (today)
  const minDate = new Date().toISOString().split("T")[0];
  
  // Get minimum time based on selected date
  const getMinTime = () => {
    const today = new Date().toISOString().split("T")[0];
    if (selectedDate === today) {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes() + 1).padStart(2, "0");
      return `${hours}:${minutes}`;
    }
    return "00:00";
  };

  const formatScheduledDate = () => {
    // Display the selected date/time as-is without timezone conversion
    return scheduledDate.toLocaleString("vi-VN", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div
      className="fixed inset-0 z-[150] bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md bg-white rounded-xl shadow-xl border border-[#e2e4e7] my-auto max-h-[90vh] flex flex-col">
        <div className="px-4 py-3 border-b border-[#e2e4e7] flex items-center justify-between flex-shrink-0">
          <h3 className="text-base font-semibold text-[#111827] flex items-center gap-2">
            <Calendar size={18} />
            Đăng theo lịch
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-[#f4f5f7] transition-colors"
            disabled={isSubmitting}
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-4 space-y-4 overflow-y-auto flex-1 min-h-0">
          <p className="text-sm text-[#4b5563]">
            Chọn thời gian để đăng bài lên các tài khoản sau:
          </p>
          <ul className="mt-1 space-y-1 text-sm text-[#111827] max-h-32 overflow-y-auto">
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

          <div className="space-y-3 pt-2">
            <div>
              <label className="block text-sm font-medium text-[#111827] mb-1.5">
                <Calendar size={14} className="inline mr-1.5" />
                Ngày đăng
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={minDate}
                className="w-full px-3 py-2 border border-[#e2e4e7] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#8b3dff] focus:border-transparent"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-1.5">
                <Clock size={14} className="inline mr-1.5" />
                Giờ đăng
              </label>
              <input
                type="time"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                min={getMinTime()}
                className="w-full px-3 py-2 border border-[#e2e4e7] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#8b3dff] focus:border-transparent"
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#111827] mb-1.5">
                <Globe size={14} className="inline mr-1.5" />
                Múi giờ
              </label>
              <select
                value={selectedTimezone}
                onChange={(e) => setSelectedTimezone(e.target.value)}
                className="w-full px-3 py-2 border border-[#e2e4e7] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[#8b3dff] focus:border-transparent bg-white"
                disabled={isSubmitting}
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz.value} value={tz.value}>
                    {tz.label}
                  </option>
                ))}
              </select>
            </div>

            {isTooClose && (
              <div className="pt-1 pb-1">
                <div className="flex items-start gap-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
                  <AlertTriangle size={16} className="text-yellow-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-yellow-800">
                    Thời gian đăng quá sát hiện tại có thể không hoàn toàn chính xác.
                  </p>
                </div>
              </div>
            )}

            <div className="pt-2 pb-1">
              <p className="text-xs text-[#6b7280] mb-1">Thời gian đã chọn:</p>
              <p className="text-sm font-semibold text-[#8b3dff]">
                {formatScheduledDate()}
              </p>
            </div>
          </div>
        </div>
        <div className="px-4 py-3 border-t border-[#e2e4e7] flex items-center justify-end gap-2 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-md border border-[#e2e4e7] text-sm font-medium hover:bg-[#f4f5f7] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={isSubmitting}
          >
            Hủy
          </button>
          <button
            onClick={handleConfirm}
            className="px-4 py-1.5 rounded-md bg-[#8b3dff] text-white text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="animate-spin">⏳</span>
                Đang lên lịch...
              </>
            ) : (
              <>
                <Calendar size={16} />
                Lên lịch đăng bài
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

