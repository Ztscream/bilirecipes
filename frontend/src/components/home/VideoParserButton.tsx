"use client";

interface VideoParserButtonProps {
    onClick: () => void;
}

export function VideoParserButton({ onClick }: VideoParserButtonProps) {
    return (
        <button
            onClick={onClick}
            className="
                bg-gradient-warm
                rounded-2xl
                px-6 py-3
                flex items-center gap-2
                text-white font-semibold
                transition-all duration-300
                hover:glow-primary hover:scale-105
                active:scale-95
                focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
            "
            aria-label="视频解析"
        >
            {/* Video/Play Icon SVG */}
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-5 h-5"
                aria-hidden="true"
            >
                <path
                    fillRule="evenodd"
                    d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm14.024-.983a1.125 1.125 0 010 1.966l-5.603 3.113A1.125 1.125 0 019 15.113V8.887c0-.857.921-1.4 1.671-.983l5.603 3.113z"
                    clipRule="evenodd"
                />
            </svg>
            <span>视频解析</span>
        </button>
    );
}
