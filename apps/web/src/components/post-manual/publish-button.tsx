"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, Loader2, Calendar, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface PublishButtonProps {
    onPublishNow: () => void;
    onSchedule?: () => void;
    isSubmitting?: boolean;
    disabled?: boolean;
    variant?: "header" | "footer";
}

export function PublishButton({
    onPublishNow,
    onSchedule,
    isSubmitting = false,
    disabled = false,
    variant = "header",
}: PublishButtonProps) {
    const [open, setOpen] = useState(false);
    const [showPublishTooltip, setShowPublishTooltip] = useState(false);
    const [showScheduleTooltip, setShowScheduleTooltip] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const publishButtonRef = useRef<HTMLButtonElement>(null);
    const scheduleButtonRef = useRef<HTMLButtonElement>(null);
    const isHeaderVariant = variant === "header";
    const iconSize = isHeaderVariant ? 14 : 16;
    const paddingX = isHeaderVariant ? "px-4" : "px-6";
    const paddingY = isHeaderVariant ? "py-1.5" : "py-2";
    const fontSize = isHeaderVariant ? "text-sm" : "text-sm";
    const fontWeight = isHeaderVariant ? "font-semibold" : "font-bold";
    const isButtonDisabled = disabled || isSubmitting;

    const handlePublishNow = () => {
        setOpen(false);
        onPublishNow();
    };

    const handleSchedule = () => {
        if (onSchedule) {
            setOpen(false);
            onSchedule();
        }
    };

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                menuRef.current &&
                buttonRef.current &&
                !menuRef.current.contains(event.target as Node) &&
                !buttonRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        if (open) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [open]);

    return (
        <div className="relative">
            <button
                ref={buttonRef}
                onClick={() => !isSubmitting && setOpen(!open)}
                disabled={isSubmitting}
                className={cn(
                    paddingX,
                    paddingY,
                    "rounded-md bg-[#8b3dff] text-white",
                    fontSize,
                    fontWeight,
                    "hover:opacity-90 transition-all flex items-center gap-2",
                    isButtonDisabled && "opacity-50 cursor-not-allowed",
                    "border-none outline-none"
                )}
            >
                {isSubmitting ? (
                    <>
                        <Loader2 size={iconSize} className="animate-spin" />
                        Đang xử lý...
                    </>
                ) : (
                    <>
                        {isHeaderVariant ? "Đăng" : "Đăng ngay"}
                        <Send size={iconSize} />
                        <ChevronDown size={iconSize - 2} className="opacity-70" />
                    </>
                )}
            </button>
            {open && (
                <div
                    ref={menuRef}
                    className="absolute right-0 top-full mt-1 min-w-[180px] bg-white border border-[#e2e4e7] rounded-lg shadow-lg z-50 overflow-visible"
                >
                    <div 
                        className="relative overflow-visible"
                        onMouseEnter={() => {
                            if (isButtonDisabled) {
                                setShowPublishTooltip(true);
                            }
                        }}
                        onMouseLeave={() => setShowPublishTooltip(false)}
                    >
                        <button
                            ref={publishButtonRef}
                            onClick={handlePublishNow}
                            disabled={isButtonDisabled}
                            className={cn(
                                "w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-[#f4f5f7] transition-colors relative",
                                isButtonDisabled && "opacity-50 cursor-not-allowed",
                                !isButtonDisabled && "cursor-pointer"
                            )}
                        >
                            <Send size={16} />
                            <span>Đăng ngay</span>
                        </button>
                        {showPublishTooltip && isButtonDisabled && (
                            <div className="absolute left-0 top-full mt-1 px-3 py-1.5 bg-[#111827] text-white text-xs rounded-md shadow-xl whitespace-nowrap z-[100] font-medium pointer-events-none">
                                Bạn cần chọn nền tảng trước
                                <div className="absolute bottom-full left-4 w-0 h-0 border-l-[6px] border-r-[6px] border-b-[6px] border-transparent border-b-[#111827]"></div>
                            </div>
                        )}
                    </div>
                    {onSchedule && (
                        <div 
                            className="relative border-t border-[#e2e4e7] overflow-visible"
                            onMouseEnter={() => {
                                if (isButtonDisabled) {
                                    setShowScheduleTooltip(true);
                                }
                            }}
                            onMouseLeave={() => setShowScheduleTooltip(false)}
                        >
                            <button
                                ref={scheduleButtonRef}
                                onClick={handleSchedule}
                                disabled={isButtonDisabled}
                                className={cn(
                                    "w-full px-3 py-2 text-left text-sm flex items-center gap-2 hover:bg-[#f4f5f7] transition-colors relative",
                                    isButtonDisabled && "opacity-50 cursor-not-allowed",
                                    !isButtonDisabled && "cursor-pointer"
                                )}
                            >
                                <Calendar size={16} />
                                <span>Đăng theo lịch</span>
                            </button>
                            {showScheduleTooltip && isButtonDisabled && (
                                <div className="absolute left-0 top-full mt-1 px-3 py-1.5 bg-[#111827] text-white text-xs rounded-md shadow-xl whitespace-nowrap z-[100] font-medium pointer-events-none">
                                    Bạn cần chọn nền tảng trước
                                    <div className="absolute bottom-full left-4 w-0 h-0 border-l-[6px] border-r-[6px] border-b-[6px] border-transparent border-b-[#111827]"></div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

