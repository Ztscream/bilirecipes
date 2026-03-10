"use client";

import { useState, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OnboardingData } from "@/app/onboarding/page";

interface PasswordStepProps {
    data: OnboardingData;
    updateData: (updates: Partial<OnboardingData>) => void;
    onNext: () => void;
    onBack: () => void;
}

// Food-themed nickname prefixes and suffixes
const NICKNAME_PREFIXES = [
    "爱吃", "小", "大厨", "美食", "厨神", "吃货", "馋嘴", "贪吃",
];
const NICKNAME_SUFFIXES = [
    "小龙虾", "火锅", "烧烤", "寿司", "披萨", "汉堡", "拉面", "饺子",
    "包子", "炒饭", "麻辣烫", "螺蛳粉", "奶茶", "蛋糕", "冰淇淋",
];

function generateRandomNickname(): string {
    const prefix = NICKNAME_PREFIXES[Math.floor(Math.random() * NICKNAME_PREFIXES.length)];
    const suffix = NICKNAME_SUFFIXES[Math.floor(Math.random() * NICKNAME_SUFFIXES.length)];
    return `${prefix}${suffix}`;
}

function getPasswordStrength(password: string): {
    score: number;
    label: string;
    color: string;
} {
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;

    if (score <= 2) return { score: 1, label: "弱", color: "bg-destructive" };
    if (score <= 4) return { score: 2, label: "中", color: "bg-yellow-500" };
    return { score: 3, label: "强", color: "bg-green-500" };
}


export function PasswordStep({ data, updateData, onNext, onBack }: PasswordStepProps) {
    const [password, setPassword] = useState(data.password);
    const [confirmPassword, setConfirmPassword] = useState("");
    const [nickname, setNickname] = useState(data.nickname || generateRandomNickname());
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    const passwordStrength = useMemo(() => getPasswordStrength(password), [password]);

    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /\d/.test(password);
    const isLongEnough = password.length >= 8;
    const isPasswordValid = isLongEnough && hasLetter && hasNumber;
    const passwordsMatch = password === confirmPassword;

    const handleNext = useCallback(() => {
        if (!isPasswordValid) {
            setError("密码需要至少8位，包含字母和数字");
            return;
        }
        if (!passwordsMatch) {
            setError("两次输入的密码不一致");
            return;
        }
        if (!nickname.trim()) {
            setError("请输入昵称");
            return;
        }
        setError("");
        updateData({ password, nickname: nickname.trim() });
        onNext();
    }, [isPasswordValid, passwordsMatch, nickname, password, updateData, onNext]);

    return (
        <Card className="border-0 bg-card/90 backdrop-blur-sm card-bilirecipe">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <CardTitle className="text-2xl">设置密码</CardTitle>
                        <p className="text-muted-foreground">创建您的账户密码和昵称</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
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
                            className="h-12 pr-10 text-lg"
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                    </div>


                    {/* Password strength indicator */}
                    {password && (
                        <div className="space-y-1">
                            <div className="flex gap-1">
                                {[1, 2, 3].map((level) => (
                                    <div
                                        key={level}
                                        className={cn(
                                            "h-1 flex-1 rounded-full transition-colors",
                                            level <= passwordStrength.score
                                                ? passwordStrength.color
                                                : "bg-muted"
                                        )}
                                    />
                                ))}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                密码强度: {passwordStrength.label}
                            </p>
                        </div>
                    )}

                    {/* Password requirements */}
                    <div className="flex flex-wrap gap-2 text-xs">
                        <span className={cn(isLongEnough ? "text-green-600" : "text-muted-foreground")}>
                            ✓ 至少8位
                        </span>
                        <span className={cn(hasLetter ? "text-green-600" : "text-muted-foreground")}>
                            ✓ 包含字母
                        </span>
                        <span className={cn(hasNumber ? "text-green-600" : "text-muted-foreground")}>
                            ✓ 包含数字
                        </span>
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium">确认密码</label>
                    <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="请再次输入密码"
                        value={confirmPassword}
                        onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            setError("");
                        }}
                        className="h-12 text-lg"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium">昵称</label>
                    <div className="flex gap-3">
                        <Input
                            type="text"
                            placeholder="请输入昵称"
                            value={nickname}
                            onChange={(e) => {
                                setNickname(e.target.value);
                                setError("");
                            }}
                            className="h-12 flex-1 text-lg"
                        />
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setNickname(generateRandomNickname())}
                            className="h-12 shrink-0"
                        >
                            随机
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        我们为您生成了一个美食主题的昵称，您也可以自定义
                    </p>
                </div>

                {error && <p className="text-sm text-destructive">{error}</p>}

                <Button
                    onClick={handleNext}
                    disabled={!isPasswordValid || !passwordsMatch || !nickname.trim()}
                    className="h-12 w-full text-lg"
                >
                    下一步
                </Button>
            </CardContent>
        </Card>
    );
}
