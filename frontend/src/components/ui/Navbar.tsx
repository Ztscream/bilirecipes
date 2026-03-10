"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, User, LogOut, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VideoParserModal } from "@/components/home/VideoParserModal";

export function Navbar() {
    const router = useRouter();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [nickname, setNickname] = useState("");
    const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

    useEffect(() => {
        // Read from localStorage and update state
        const checkAuth = () => {
            const token = localStorage.getItem("token");
            const storedNickname = localStorage.getItem("nickname");
            setIsLoggedIn(!!token);
            setNickname(storedNickname || "");
        };
        checkAuth();

        // Listen for storage changes (e.g., login/logout in another tab)
        window.addEventListener("storage", checkAuth);
        return () => window.removeEventListener("storage", checkAuth);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user_id");
        localStorage.removeItem("nickname");
        setIsLoggedIn(false);
        router.push("/");
    };

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
            <div className="mx-auto flex max-w-7xl items-center justify-between">
                {/* Logo */}
                <Link href="/" className="text-2xl font-bold text-white drop-shadow-lg">
                    🍳 BiliRecipe
                </Link>

                {/* Right side buttons */}
                <div className="flex items-center gap-3">
                    {/* Video Parser button - always visible */}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            if (!isLoggedIn) {
                                router.push("/login");
                            } else {
                                setIsVideoModalOpen(true);
                            }
                        }}
                        className="gap-2 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                    >
                        <PlayCircle className="h-4 w-4" />
                        视频解析
                    </Button>

                    {/* Search button - always visible */}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            if (!isLoggedIn) {
                                router.push("/login");
                            } else {
                                router.push("/search");
                            }
                        }}
                        className="gap-2 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                    >
                        <Search className="h-4 w-4" />
                        搜索
                    </Button>

                    {isLoggedIn ? (
                        <>
                            {/* Profile button */}
                            <Link href="/profile">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="gap-2 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                                >
                                    <User className="h-4 w-4" />
                                    {nickname || "个人中心"}
                                </Button>
                            </Link>

                            {/* Logout button */}
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleLogout}
                                className="gap-2 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                            >
                                <LogOut className="h-4 w-4" />
                                退出
                            </Button>

                            {/* Video Parser Modal */}
                            <VideoParserModal
                                isOpen={isVideoModalOpen}
                                onClose={() => setIsVideoModalOpen(false)}
                            />
                        </>
                    ) : (
                        <>
                            {/* Login button */}
                            <Link href="/login">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                                >
                                    登录
                                </Button>
                            </Link>

                            {/* Register button with gradient */}
                            <Link href="/onboarding">
                                <Button
                                    size="sm"
                                    className="bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/25 hover:shadow-xl hover:shadow-orange-500/30 transition-all hover:scale-105 border-0"
                                >
                                    注册
                                </Button>
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
