"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, EyeOff } from "lucide-react";

// Chinese phone number regex
const PHONE_REGEX = /^1[3-9]\d{9}$/;

export default function LoginPage() {
    const router = useRouter();
    const [phone, setPhone] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const isPhoneValid = PHONE_REGEX.test(phone);
    const isPasswordValid = password.length >= 8;

    const handleLogin = useCallback(async () => {
        if (!isPhoneValid) {
            setError("请输入正确的手机号");
            return;
        }
        if (!isPasswordValid) {
            setError("密码至少8位");
            return;
        }

        setError("");
        setIsLoading(true);

        try {
            const response = await fetch("http://localhost:8000/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    account: phone,
                    password: password,
                }),
            });

            const result = await response.json();

            if (result.code === 0 && result.data) {
                // Store token and user info
                localStorage.setItem("token", result.data.token);
                localStorage.setItem("user_id", String(result.data.user_id));
                localStorage.setItem("nickname", result.data.nickname);

                // Redirect to home page and force refresh to update navbar
                window.location.href = "/";
            } else {
                // Display error message (Requirement 2.2)
                setError(result.msg || "登录失败，请检查账号密码");
            }
        } catch {
            setError("网络错误，请检查网络连接");
        } finally {
            setIsLoading(false);
        }
    }, [isPhoneValid, isPasswordValid, phone, password, router]);


    const handleKeyDown = useCallback(
        (e: React.KeyboardEvent) => {
            if (e.key === "Enter" && isPhoneValid && isPasswordValid && !isLoading) {
                handleLogin();
            }
        },
        [isPhoneValid, isPasswordValid, isLoading, handleLogin]
    );

    return (
        <div className="relative min-h-screen w-full overflow-hidden">
            {/* Blur background with food image */}
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                    backgroundImage: `url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1920&q=80')`,
                }}
            />
            <div className="absolute inset-0 bg-background/80 backdrop-blur-xl" />
            {/* Decorative gradient blobs */}
            <div className="absolute top-1/4 -left-20 h-80 w-80 rounded-full bg-gradient-to-br from-orange-500/20 to-amber-500/10 blur-3xl" />
            <div className="absolute bottom-1/4 -right-20 h-96 w-96 rounded-full bg-gradient-to-tl from-rose-500/15 to-orange-500/10 blur-3xl" />

            {/* Content */}
            <div className="relative z-10 flex min-h-screen items-center justify-center px-6 py-8">
                <Card className="w-full max-w-md border-0 bg-card/90 backdrop-blur-sm card-bilirecipe">
                    <CardHeader className="text-center">
                        <div className="mb-4 text-6xl">🍳</div>
                        <CardTitle className="text-2xl">欢迎使用BiliRecipes</CardTitle>
                        <p className="text-muted-foreground">登录您的 BiliRecipe 账户</p>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">手机号</label>
                            <Input
                                type="tel"
                                placeholder="请输入手机号"
                                value={phone}
                                onChange={(e) => {
                                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 11));
                                    setError("");
                                }}
                                onKeyDown={handleKeyDown}
                                className="h-12 text-lg"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">密码</label>
                            <div className="relative">
                                <Input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="请输入密码"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        setError("");
                                    }}
                                    onKeyDown={handleKeyDown}
                                    className="h-12 pr-10 text-lg"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-5 w-5" />
                                    ) : (
                                        <Eye className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                                {error}
                            </div>
                        )}

                        <Button
                            onClick={handleLogin}
                            disabled={!isPhoneValid || !isPasswordValid || isLoading}
                            className="h-12 w-full text-lg bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-lg shadow-orange-500/25 transition-all hover:shadow-xl hover:shadow-orange-500/30"
                        >
                            {isLoading ? "登录中..." : "登录"}
                        </Button>

                        <div className="text-center text-sm text-muted-foreground">
                            还没有账户？{" "}
                            <Link href="/onboarding" className="text-primary hover:underline">
                                立即注册
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
