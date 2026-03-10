"use client";

import { useState, useEffect } from "react";
import { ChevronUp } from "lucide-react";

/**
 * BackToTop - 回到顶部按钮
 * 当用户滚动超过一定距离时显示
 */
export function BackToTop() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            // 滚动超过 400px 时显示按钮
            setVisible(window.scrollY > 400);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <button
            onClick={scrollToTop}
            className={`
                fixed bottom-6 right-6 z-50
                flex items-center justify-center
                w-12 h-12 rounded-full
                bg-[#FF6B35] text-white
                shadow-lg
                transition-all duration-300 ease-out
                hover:bg-[#e55a2b] hover:scale-110
                ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}
            `}
            aria-label="回到顶部"
        >
            <ChevronUp className="w-6 h-6" />
        </button>
    );
}
