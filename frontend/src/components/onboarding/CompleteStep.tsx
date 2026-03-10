"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import type { OnboardingData } from "@/app/onboarding/page";

interface CompleteStepProps {
    data: OnboardingData;
}

/**
 * Upload avatar to the server after registration
 * @param token - Authentication token from registration
 * @param avatarFile - The avatar file to upload
 * @returns The avatar URL if successful, null otherwise
 */
async function uploadAvatar(token: string, avatarFile: File): Promise<string | null> {
    try {
        const formData = new FormData();
        formData.append("file", avatarFile);

        const response = await fetch("http://localhost:8000/users/avatar", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
            },
            body: formData,
        });

        const result = await response.json();
        if (result.code === 0 && result.data?.avatar_url) {
            return result.data.avatar_url;
        }
        return null;
    } catch {
        // Avatar upload failure is non-critical, user can upload later
        console.error("Avatar upload failed");
        return null;
    }
}

export function CompleteStep({ data }: CompleteStepProps) {
    const router = useRouter();
    const [isRegistering, setIsRegistering] = useState(true);
    const [error, setError] = useState("");
    const hasRegistered = useRef(false);

    useEffect(() => {
        // Prevent duplicate registration calls
        if (hasRegistered.current) return;
        hasRegistered.current = true;

        const registerUser = async () => {
            try {
                // Call registration API
                const response = await fetch("http://localhost:8000/auth/register", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        account: data.phone,
                        password: data.password,
                        nickname: data.nickname,
                        gender: data.gender,
                        taste_style: data.tasteStyle,
                        restrictions: data.restrictions,
                    }),
                });

                const result = await response.json();

                if (result.code === 0) {
                    // Store token and user info
                    const token = result.data?.token;
                    if (token) {
                        localStorage.setItem("token", token);
                        localStorage.setItem("user_id", String(result.data.user_id));
                        localStorage.setItem("nickname", result.data.nickname || data.nickname);

                        // Upload avatar if provided (Requirements: 1.6, 4.2)
                        if (data.avatarFile) {
                            const avatarUrl = await uploadAvatar(token, data.avatarFile);
                            if (avatarUrl) {
                                localStorage.setItem("avatar_url", avatarUrl);
                            }
                        }
                    }
                    setIsRegistering(false);

                    // Auto-redirect to home page and force refresh to update navbar
                    setTimeout(() => {
                        window.location.href = "/";
                    }, 2500);
                } else {
                    setError(result.msg || "注册失败，请重试");
                    setIsRegistering(false);
                }
            } catch {
                setError("网络错误，请检查网络连接");
                setIsRegistering(false);
            }
        };

        registerUser();
    }, []); // eslint-disable-line react-hooks/exhaustive-deps


    if (error) {
        return (
            <Card className="border-0 bg-card/90 backdrop-blur-sm card-bilirecipe">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="mb-4 text-6xl">😢</div>
                    <h2 className="mb-2 text-2xl font-bold text-destructive">注册失败</h2>
                    <p className="mb-6 text-muted-foreground">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="text-primary hover:underline"
                    >
                        重新尝试
                    </button>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="border-0 bg-card/90 backdrop-blur-sm card-bilirecipe">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                {/* Chef animation placeholder - using CSS animation instead of Lottie for simplicity */}
                <div className="relative mb-6">
                    <div className="animate-bounce text-8xl">👨‍🍳</div>
                    {!isRegistering && (
                        <div className="absolute -right-2 -top-2 animate-ping text-4xl">✨</div>
                    )}
                </div>

                {isRegistering ? (
                    <>
                        <h2 className="mb-2 text-2xl font-bold">正在创建账户...</h2>
                        <p className="text-muted-foreground">请稍候，我们正在为您准备美食之旅</p>
                        {/* Loading dots */}
                        <div className="mt-4 flex gap-1">
                            {[0, 1, 2].map((i) => (
                                <div
                                    key={i}
                                    className="h-2 w-2 animate-pulse rounded-full bg-primary"
                                    style={{ animationDelay: `${i * 0.2}s` }}
                                />
                            ))}
                        </div>
                    </>
                ) : (
                    <>
                        <h2 className="mb-2 text-2xl font-bold text-primary">注册成功！</h2>
                        <p className="mb-2 text-lg">欢迎加入 BiliRecipe，{data.nickname}！</p>
                        <p className="text-muted-foreground">即将跳转到首页...</p>
                        {/* Progress bar for redirect */}
                        <div className="mt-4 h-1 w-48 overflow-hidden rounded-full bg-muted">
                            <div
                                className="h-full animate-[progress_2.5s_ease-out] rounded-full bg-primary"
                                style={{
                                    animation: "progress 2.5s ease-out forwards",
                                }}
                            />
                        </div>
                    </>
                )}
            </CardContent>

            <style jsx>{`
        @keyframes progress {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }
      `}</style>
        </Card>
    );
}
