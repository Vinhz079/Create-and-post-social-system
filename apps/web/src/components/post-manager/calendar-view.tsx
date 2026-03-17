import React, { useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { RippleButton } from "@/components/ui/ripple-button";

import { DailyPostsModal, type ModalPostGroup as CalendarGroup } from "./daily-posts-modal";

type PostManagerCalendarProps = {
  groups: CalendarGroup[];
};

type CalendarCell = {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  publishedCount: number;
  scheduledCount: number;
  processingCount: number;
};

function formatMonthLabel(date: Date) {
  try {
    return date.toLocaleDateString("vi-VN", {
      month: "long",
      year: "numeric",
    });
  } catch {
    return `${date.getMonth() + 1}/${date.getFullYear()}`;
  }
}

function getDateKey(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function PostManagerCalendar({ groups }: PostManagerCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const todayKey = getDateKey(new Date());

  const { publishedByDate, scheduledByDate, processingByDate } = useMemo(() => {
    const published: Record<string, number> = {};
    const scheduled: Record<string, number> = {};
    const processing: Record<string, number> = {};

    for (const g of groups) {
      if (!g.records || g.records.length === 0) continue;

      let earliestPublished: Date | null = null;
      let earliestScheduled: Date | null = null;
      let earliestProcessing: Date | null = null;

      for (const r of g.records) {
        if (!r.createdAt) continue;
        const d = new Date(r.createdAt);
        if (Number.isNaN(d.getTime())) continue;
        const ts = d.getTime();
        const status = (r.status || "").toUpperCase();
        const method = (r.postMethod || "").toUpperCase();

        if (status === "PUBLISHED") {
          if (!earliestPublished || ts < earliestPublished.getTime()) {
            earliestPublished = d;
          }
        } else if (method === "SCHEDULE") {
          if (!earliestScheduled || ts < earliestScheduled.getTime()) {
            earliestScheduled = d;
          }
        } else if (status === "PROCESSING") {
          if (!earliestProcessing || ts < earliestProcessing.getTime()) {
            earliestProcessing = d;
          }
        }
      }

      if (earliestPublished) {
        const key = getDateKey(earliestPublished);
        published[key] = (published[key] || 0) + 1;
      }
      if (earliestScheduled) {
        const key = getDateKey(earliestScheduled);
        scheduled[key] = (scheduled[key] || 0) + 1;
      }
      if (earliestProcessing) {
        const key = getDateKey(earliestProcessing);
        processing[key] = (processing[key] || 0) + 1;
      }
    }

    return { publishedByDate: published, scheduledByDate: scheduled, processingByDate: processing };
  }, [groups]);

  const cells = useMemo<CalendarCell[]>(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const startOfMonth = new Date(year, month, 1);
    const endOfMonth = new Date(year, month + 1, 0);

    // Convert JS Sunday-first (0) to Monday-first (0)
    const startWeekday = (startOfMonth.getDay() + 6) % 7;
    const daysInMonth = endOfMonth.getDate();

    const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;
    const cells: CalendarCell[] = [];

    for (let i = 0; i < totalCells; i++) {
      const dayOffset = i - startWeekday;
      const cellDate = new Date(year, month, 1 + dayOffset);
      const key = getDateKey(cellDate);
      const isCurrentMonth = cellDate.getMonth() === month;

      cells.push({
        date: cellDate,
        isCurrentMonth,
        isToday: key === todayKey,
        publishedCount: publishedByDate[key] || 0,
        scheduledCount: scheduledByDate[key] || 0,
        processingCount: processingByDate[key] || 0,
      });
    }

    return cells;
  }, [currentMonth, publishedByDate, scheduledByDate, processingByDate, todayKey]);

  const handlePrevMonth = () => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const handleToday = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 relative">
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Lịch nội dung
          </h3>
        </div>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <span className="text-xl font-bold text-slate-800 dark:text-slate-100 uppercase pointer-events-auto tracking-wider">
            {formatMonthLabel(currentMonth)}
          </span>
        </div>
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="inline-flex items-center justify-center rounded-full size-9 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-slate-300/70 dark:focus:ring-slate-600/70"
          >
            <span className="sr-only">Tháng trước</span>
            <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
          </button>
          <RippleButton
            type="button"
            onClick={handleToday}
            rippleColor="#ffffff"
            className="bg-[#3B82F6] hover:bg-[#2563EB] text-white px-5 h-9 rounded-md flex items-center gap-2 shadow-md hover:shadow-lg transition-all duration-300"
          >
            {/* <Calendar className="w-4 h-4 shrink-0" /> */}
            <span className="text-sm font-semibold whitespace-nowrap">
              Hôm nay
            </span>
          </RippleButton>
          <button
            type="button"
            onClick={handleNextMonth}
            className="inline-flex items-center justify-center rounded-full size-9 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-slate-300/70 dark:focus:ring-slate-600/70"
          >
            <span className="sr-only">Tháng sau</span>
            <ChevronRight className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Calendar grid */}
      <div className="px-4 pt-4 pb-5">
        {/* Days of week */}
        <div className="grid grid-cols-7 mb-2">
          {["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"].map((label) => (
            <div
              key={label}
              className="text-center py-2 text-[11px] font-semibold text-slate-500 uppercase tracking-widest"
            >
              {label}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-px bg-slate-200 dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
          {cells.map((cell) => {
            const key = getDateKey(cell.date);
            const dayNumber = cell.date.getDate();
            const hasPublished = cell.publishedCount > 0;
            const hasScheduled = cell.scheduledCount > 0;
            const hasProcessing = cell.processingCount > 0;

            if (!cell.isCurrentMonth) {
              return (
                <div
                  key={key}
                  onClick={() => setSelectedDate(cell.date)}
                  className="bg-slate-50 dark:bg-slate-900/50 p-3 opacity-60 min-h-[120px] flex flex-col cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <span className="text-sm font-medium text-slate-400 mb-1">{dayNumber}</span>
                  {(hasPublished || hasScheduled || hasProcessing) && (
                    <div className="mt-1 flex flex-col gap-1">
                      {hasPublished && (
                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold cursor-pointer hover:ring-1 ring-emerald-500/70 transition-all">
                          <span className="size-1.5 rounded-full bg-emerald-500" />
                          <span className="truncate">
                            {cell.publishedCount} bài đã đăng
                          </span>
                        </div>
                      )}
                      {hasScheduled && (
                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-[11px] font-semibold cursor-pointer hover:ring-1 ring-blue-500/70 transition-all">
                          <span className="size-1.5 rounded-full bg-blue-500" />
                          <span className="truncate">
                            {cell.scheduledCount} bài hẹn giờ
                          </span>
                        </div>
                      )}
                      {hasProcessing && (
                        <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[11px] font-semibold cursor-pointer hover:ring-1 ring-amber-500/70 transition-all">
                          <span className="size-1.5 rounded-full bg-amber-500" />
                          <span className="truncate">
                            {cell.processingCount} bài đang xử lý
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            }

            const baseClasses =
              "relative bg-white dark:bg-slate-900 p-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors min-h-[120px] flex flex-col cursor-pointer group hover:border-[#8b3dff]/30 hover:shadow-sm";
            const todayClasses = cell.isToday
              ? "ring-2 ring-blue-500 ring-inset bg-blue-50/60 dark:bg-blue-950/30 z-[1]"
              : "";

            return (
              <div
                key={key}
                onClick={() => setSelectedDate(cell.date)}
                className={`${baseClasses} ${todayClasses} border border-transparent`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-sm font-bold ${cell.isToday ? "text-blue-600" : "text-slate-900 dark:text-slate-100"
                      }`}
                  >
                    {dayNumber}
                  </span>
                  {cell.isToday && (
                    <span className="text-[10px] font-semibold uppercase text-blue-600">
                      Hôm nay
                    </span>
                  )}
                </div>
                {(hasPublished || hasScheduled || hasProcessing) && (
                  <div className="mt-3 flex flex-col gap-1">
                    {hasPublished && (
                      <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold cursor-pointer hover:ring-1 ring-emerald-500/70 transition-all">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        <span className="truncate">
                          {cell.publishedCount} bài đã đăng
                        </span>
                      </div>
                    )}
                    {hasScheduled && (
                      <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-[11px] font-semibold cursor-pointer hover:ring-1 ring-blue-500/70 transition-all">
                        <span className="size-1.5 rounded-full bg-blue-500" />
                        <span className="truncate">
                          {cell.scheduledCount} bài hẹn giờ
                        </span>
                      </div>
                    )}
                    {hasProcessing && (
                      <div className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[11px] font-semibold cursor-pointer hover:ring-1 ring-amber-500/70 transition-all">
                        <span className="size-1.5 rounded-full bg-amber-500" />
                        <span className="truncate">
                          {cell.processingCount} bài đang xử lý
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer summary */}
      <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          Tổng cộng{" "}
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            {groups.length}
          </span>{" "}
          bài viết gốc trong phạm vi lọc hiện tại.
        </span>
        <span className="italic">
          Dữ liệu được lấy tự động từ lịch sử bài viết đã đăng.
        </span>
      </div>

      {selectedDate && (
        <DailyPostsModal
          date={selectedDate}
          groups={groups
            .map((g) => {
              const recordsForDay = g.records?.filter((r) => {
                if (!r.createdAt) return false;
                return getDateKey(new Date(r.createdAt)) === getDateKey(selectedDate);
              }) ?? [];

              if (recordsForDay.length === 0) return null;

              return {
                ...g,
                records: recordsForDay,
              };
            })
            .filter((g): g is CalendarGroup => g !== null)}
          onClose={() => setSelectedDate(null)}
        />
      )}
    </div>
  );
}

