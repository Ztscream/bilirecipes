"use client";

import { useLenis } from "@/providers/LenisProvider";

/**
 * AutoFlowIndicator - Visible indicator when auto-flow mode is active
 * Requirements: 11.2
 * 
 * Displays a floating indicator showing auto-flow status with toggle button
 */
export function AutoFlowIndicator() {
    const { isAutoFlow, toggleAutoFlow } = useLenis();

    return (
        <button
            onClick={toggleAutoFlow}
            className={`
                fixed bottom-6 right-6 z-50
                flex items-center gap-2 px-4 py-2
                rounded-full shadow-lg
                transition-all duration-300 ease-out
                ${isAutoFlow
                    ? "bg-[#FF6B35] text-white scale-100 opacity-100"
                    : "bg-white/80 dark:bg-gray-800/80 text-gray-600 dark:text-gray-300 scale-95 opacity-70 hover:opacity-100 hover:scale-100"
                }
                backdrop-blur-sm
                border border-gray-200/50 dark:border-gray-700/50
            `}
            aria-label={isAutoFlow ? "停止自动滚动" : "开启自动滚动"}
            title="按 F 键切换自动滚动模式"
        >
            {/* Auto-flow icon - animated when active */}
            <svg
                className={`w-5 h-5 ${isAutoFlow ? "animate-pulse" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
            >
                {isAutoFlow ? (
                    // Pause icon when active
                    <>
                        <rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" />
                        <rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" />
                    </>
                ) : (
                    // Play/scroll icon when inactive
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 14l-7 7m0 0l-7-7m7 7V3"
                    />
                )}
            </svg>

            {/* Status text */}
            <span className="text-sm font-medium whitespace-nowrap">
                {isAutoFlow ? "自动滚动中" : "自动滚动"}
            </span>

            {/* Animated indicator dot when active */}
            {isAutoFlow && (
                <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </span>
            )}
        </button>
    );
}
