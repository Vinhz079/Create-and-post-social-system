"use client";

import { useState } from "react";
import type { PlatformPreviewProps } from "./types";
import { useEditableContent } from "./use-editable-content";

export function InstagramPreview({ content, mediaItems, editable, onContentChange }: PlatformPreviewProps) {
    const [currentSlide, setCurrentSlide] = useState(0);
    const { contentRef, handleCompositionStart, handleCompositionEnd, handleInput, handleBlur } = useEditableContent<HTMLSpanElement>({
        content,
        onContentChange,
    });

    return (
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-black p-4 md:p-8">
            <div className="max-w-[375px] mx-auto w-full">
                {/* Instagram Post Preview */}
                <div className="bg-white rounded-lg overflow-hidden shadow-lg">
                    {/* Header */}
                    <div className="p-3 flex items-center gap-3 border-b border-[#dbdbdb]">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 p-0.5">
                            <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                                <div className="w-7 h-7 rounded-full bg-gray-300"></div>
                            </div>
                        </div>
                        <div className="flex-1">
                            <div className="font-semibold text-[14px] text-[#262626]">username</div>
                        </div>
                        <button>
                            <svg className="w-5 h-5 text-[#262626]" fill="currentColor" viewBox="0 0 24 24">
                                <circle cx="12" cy="12" r="1.5" />
                                <circle cx="6" cy="12" r="1.5" />
                                <circle cx="18" cy="12" r="1.5" />
                            </svg>
                        </button>
                    </div>

                    {/* Media */}
                    {mediaItems.length > 0 ? (
                        mediaItems[0].type === "video" ? (
                            <div className="relative w-full" style={{ aspectRatio: "9/16" }}>
                                <video
                                    src={mediaItems[0].url}
                                    controls
                                    className="w-full h-full object-cover"
                                />
                            </div>
                        ) : mediaItems.length === 1 ? (
                            <div className="w-full bg-black flex items-center justify-center flex-col" style={{ minHeight: "375px" }}>
                                <img
                                    src={mediaItems[0].url}
                                    alt="Post media"
                                    className="max-w-full max-h-[500px] object-contain my-auto"
                                    onError={(e) => {
                                        (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                    }}
                                />
                            </div>
                        ) : (
                            <div className="relative w-full bg-black flex flex-col justify-center" style={{ minHeight: "375px" }}>
                                <div className="overflow-hidden w-full">
                                    <div
                                        className="flex transition-transform duration-300"
                                        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                                    >
                                        {mediaItems.map((item, index) => (
                                            <div
                                                key={index}
                                                className="w-full h-full shrink-0 flex items-center justify-center flex-col min-h-[375px]"
                                            >
                                                <img
                                                    src={item.url}
                                                    alt={`Post media ${index + 1}`}
                                                    className="max-w-full max-h-[500px] object-contain mx-auto my-auto"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Navigation arrows */}
                                {mediaItems.length > 1 && (
                                    <>
                                        {currentSlide > 0 && (
                                            <button
                                                onClick={() => setCurrentSlide(currentSlide - 1)}
                                                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                                </svg>
                                            </button>
                                        )}
                                        {currentSlide < mediaItems.length - 1 && (
                                            <button
                                                onClick={() => setCurrentSlide(currentSlide + 1)}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </button>
                                        )}
                                    </>
                                )}

                                {/* Dots indicator */}
                                {mediaItems.length > 1 && (
                                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5">
                                        {mediaItems.map((_, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setCurrentSlide(index)}
                                                className={`w-1.5 h-1.5 rounded-full transition-all ${index === currentSlide ? "bg-white w-6" : "bg-white/50"
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                )}
                            </div>
                        )
                    ) : (
                        <div className="w-full bg-gray-100" style={{ aspectRatio: "1/1", minHeight: "375px" }}></div>
                    )}

                    {/* Actions */}
                    <div className="p-3 space-y-2">
                        <div className="flex items-center gap-4">
                            <button>
                                <svg className="w-6 h-6 text-[#262626]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                            </button>
                            <button className="hover:opacity-60 transition-opacity">
                                <svg
                                    className="w-6 h-6"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M21 11.5c0 4.14-4.03 7.5-9 7.5a10.3 10.3 0 01-4.1-.82L3 20l1.55-3.6A7.2 7.2 0 013 11.5C3 7.36 7.03 4 12 4s9 3.36 9 7.5z" />
                                </svg>
                            </button>
                            <button className="hover:opacity-60 transition-opacity">
                                <svg
                                    className="w-6 h-6"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.4"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M22 2L11 13" />
                                    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
                                </svg>
                            </button>


                            <div className="flex-1"></div>
                            <button>
                                <svg className="w-6 h-6 text-[#262626]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                </svg>
                            </button>
                        </div>

                        {/* Likes */}
                        <div className="font-semibold text-[14px] text-[#262626]">0 likes</div>

                        {/* Caption */}
                        <div className="text-[14px] text-[#262626] break-words word-break break-all">
                            <span className="font-semibold">username</span>{" "}
                            {editable ? (
                                <span
                                    ref={contentRef}
                                    className="whitespace-pre-wrap outline-none min-h-[20px] focus:ring-1 focus:ring-blue-500 rounded px-1 -mx-1 inline-block"
                                    contentEditable
                                    suppressContentEditableWarning
                                    onCompositionStart={handleCompositionStart}
                                    onCompositionEnd={handleCompositionEnd}
                                    onInput={handleInput}
                                    onBlur={handleBlur}
                                    style={{
                                        wordWrap: "break-word",
                                        overflowWrap: "break-word"
                                    }}
                                />
                            ) : (
                                <span className="whitespace-pre-wrap">{content || "Nội dung bài viết..."}</span>
                            )}
                        </div>

                        {/* View comments */}
                        <button className="text-[14px] text-[#8e8e8e]">
                            View all comments
                        </button>

                        {/* Time */}
                        <div className="text-[10px] text-[#8e8e8e] uppercase">Just now</div>
                    </div>
                </div>
            </div>
        </div>
    );
}

