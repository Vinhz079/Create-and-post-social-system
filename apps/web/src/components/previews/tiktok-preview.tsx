"use client";

import { useState } from "react";
import type { PlatformPreviewProps } from "./types";
import { useEditableContent } from "./use-editable-content";

export function TikTokPreview({ content, mediaItems, editable, onContentChange }: PlatformPreviewProps) {
    const [currentSlide, setCurrentSlide] = useState(0);
    const { contentRef, handleCompositionStart, handleCompositionEnd, handleInput, handleBlur } = useEditableContent<HTMLParagraphElement>({
        content,
        onContentChange,
    });
    return (
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-black p-4 md:p-8">
            <div className="max-w-[340px] mx-auto w-full">
                {/* TikTok Post Preview */}
                <div
                    className="relative bg-black rounded-[1.75rem] overflow-hidden border border-white/10"
                    style={{ aspectRatio: "9/16" }}
                >
                    {/* Video/Image background */}
                    <div className="absolute inset-0">
                        {mediaItems.length > 0 && mediaItems[0].type === "video" ? (
                            <video
                                src={mediaItems[0].url}
                                controls
                                className="w-full h-full object-cover"
                            />
                        ) : mediaItems.length === 1 ? (
                            <img
                                src={mediaItems[0].url}
                                alt="Video thumbnail"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src =
                                        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23222222' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EVideo%3C/text%3E%3C/svg%3E";
                                }}
                            />
                        ) : mediaItems.length > 1 ? (
                            <div className="relative w-full h-full overflow-hidden">
                                <div
                                    className="flex transition-transform duration-300 h-full"
                                    style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                                >
                                    {mediaItems.map((item, index) => (
                                        <div
                                            key={index}
                                            className="w-full shrink-0 h-full"
                                        >
                                            <img
                                                src={item.url}
                                                alt={`Media ${index + 1}`}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src =
                                                        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23222222' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                                }}
                                            />
                                        </div>
                                    ))}
                                </div>

                                {/* Navigation arrows */}
                                {mediaItems.length > 1 && (
                                    <>
                                        {currentSlide > 0 && (
                                            <button
                                                onClick={() => setCurrentSlide(currentSlide - 1)}
                                                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70 transition-colors z-10"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                                </svg>
                                            </button>
                                        )}
                                        {currentSlide < mediaItems.length - 1 && (
                                            <button
                                                onClick={() => setCurrentSlide(currentSlide + 1)}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70 transition-colors z-10"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </button>
                                        )}
                                    </>
                                )}

                                {/* Pagination indicators - lighter color instead of wider */}
                                {mediaItems.length > 1 && (
                                    <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-1.5">
                                        {mediaItems.map((_, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setCurrentSlide(index)}
                                                className={`w-1.5 h-1.5 rounded-full transition-all ${
                                                    index === currentSlide ? "bg-white" : "bg-white/30"
                                                }`}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                                <span className="text-white/50 text-sm">Không có video</span>
                            </div>
                        )}
                    </div>

                    {/* Gradient overlay for readability (không chặn click video) */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/80" />

                    {/* Header: Following / For You */}
                    <div className="absolute top-4 inset-x-0 px-4 flex items-center justify-between text-white">
                        <div className="w-10 flex items-center">
                            <div className="w-6 h-6 rounded-full border border-white/50 flex items-center justify-center text-[10px] uppercase tracking-tight">
                                Live
                            </div>
                        </div>
                        <div className="flex items-center gap-6 text-sm font-semibold">
                            <span className="text-white/60">Following</span>
                            <div className="flex flex-col items-center">
                                <span>For You</span>
                                <div className="h-0.5 w-6 bg-white rounded-full mt-1" />
                            </div>
                        </div>
                        <div className="w-10 flex justify-end">
                            <div className="w-6 h-6 rounded-full bg-black/60 flex items-center justify-center">
                                <svg
                                    className="w-3.5 h-3.5 text-white"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <circle cx="11" cy="11" r="6" strokeWidth={2} />
                                    <path d="m16 16 3 3" strokeWidth={2} strokeLinecap="round" />
                                </svg>
                            </div>
                        </div>
                    </div>

                    {/* Right side actions (profile + like/comment/bookmark/share + record) */}
                    <div className="absolute bottom-16 right-3 flex flex-col items-center gap-4 text-white">
                        {/* Creator profile */}
                        <div className="relative mb-1">
                            <div className="w-11 h-11 rounded-full border-2 border-white bg-gray-700 flex items-center justify-center text-sm font-bold">
                                U
                            </div>
                            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#fa2e57] rounded-full w-5 h-5 flex items-center justify-center border-2 border-black">
                                <span className="text-[11px] leading-none">+</span>
                            </div>
                        </div>

                        {/* Like */}
                        <div className="flex flex-col items-center gap-0.5">
                            <button className="w-10 h-10 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                                </svg>
                            </button>
                            <span className="text-[10px] font-semibold">0</span>
                        </div>

                        {/* Comment */}
                        <div className="flex flex-col items-center gap-0.5">
                            <button className="w-10 h-10 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M8 10h8M8 14h5M5 20l3.5-3H18a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11z"
                                    />
                                </svg>
                            </button>
                            <span className="text-[10px] font-semibold">0</span>
                        </div>

                        {/* Bookmark */}
                        <div className="flex flex-col items-center gap-0.5">
                            <button className="w-10 h-10 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-7-4-7 4z"
                                    />
                                </svg>
                            </button>
                            <span className="text-[10px] font-semibold">0</span>
                        </div>

                        {/* Share */}
                        <div className="flex flex-col items-center gap-0.5">
                            <button className="w-10 h-10 rounded-full flex items-center justify-center">
                                <svg
                                    className="w-5 h-5"
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                >
                                    <path d="M16.5 8.5L14.7 10.3l2.3 2.3H10c-2.76 0-5 2.24-5 5v1h2v-1c0-1.65 1.35-3 3-3h7l-2.3 2.3 1.8 1.8L22 12l-5.5-5.5z" />
                                </svg>
                            </button>
                            <span className="text-[10px] font-semibold">0</span>
                        </div>


                        {/* Spinning record (static preview) */}
                        <div className="w-10 h-10 bg-neutral-800 rounded-full flex items-center justify-center border-[5px] border-neutral-700/60">
                            <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-pink-500 via-yellow-400 to-purple-500" />
                        </div>
                    </div>

                    {/* Bottom text content (username, caption, music) */}
                    <div className="absolute left-4 right-20 bottom-6 text-white">
                        <div className="space-y-1.5 text-sm">
                            <div className="font-semibold text-[15px]">@username</div>
                            {editable ? (
                                <p
                                    ref={contentRef}
                                    className="text-[13px] leading-snug whitespace-pre-wrap outline-none min-h-[20px] focus:ring-1 focus:ring-blue-500 rounded px-1 -mx-1"
                                    contentEditable
                                    suppressContentEditableWarning
                                    onCompositionStart={handleCompositionStart}
                                    onCompositionEnd={handleCompositionEnd}
                                    onInput={handleInput}
                                    onBlur={handleBlur}
                                    style={{
                                        wordBreak: "keep-all",
                                        overflowWrap: "break-word",
                                        wordWrap: "break-word"
                                    }}
                                />
                            ) : (
                                <p className="text-[13px] leading-snug whitespace-pre-wrap" style={{ wordBreak: "keep-all", overflowWrap: "break-word" }}>
                                    {content || "Nội dung bài viết..."}
                                </p>
                            )}
                            <div className="flex items-center gap-2 mt-1 text-[11px]">
                                <div className="w-3 h-3 rounded-full border border-white flex items-center justify-center">
                                    <div className="w-1.5 h-1.5 rounded-full bg-white" />
                                </div>
                                <span className="truncate">Original audio · username</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

