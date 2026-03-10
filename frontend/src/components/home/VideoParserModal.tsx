"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { X, Play, Loader2, RefreshCw, ChefHat, Clock, Lightbulb, Apple, LogIn } from "lucide-react";
import { cn, extractBvid } from "@/lib/utils";
import { parseVideoUrl, ParseVideoResult } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";

export interface VideoParserModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export type ModalState = "input" | "loading" | "success" | "error" | "auth_required";

export interface ModalInternalState {
    state: ModalState;
    url: string;
    result: ParseVideoResult | null;
    error: string | null;
}

const initialState: ModalInternalState = {
    state: "input",
    url: "",
    result: null,
    error: null,
};

export function VideoParserModal({ isOpen, onClose }: VideoParserModalProps) {
    const router = useRouter();
    const [internalState, setInternalState] = useState<ModalInternalState>(initialState);
    const prevIsOpenRef = useRef(false);

    // Reset state when modal opens - use effect with callback to avoid lint warning
    useEffect(() => {
        if (isOpen && !prevIsOpenRef.current) {
            // Modal just opened - check auth first
            if (!isAuthenticated()) {
                setInternalState(prev => ({
                    ...prev,
                    state: "auth_required",
                }));
            } else {
                setInternalState(initialState);
            }
        }
        prevIsOpenRef.current = isOpen;
    }, [isOpen]);

    const handleSubmit = useCallback(async () => {
        const { url } = internalState;

        // Validate URL/BVID
        const bvid = extractBvid(url);
        if (!bvid) {
            setInternalState(prev => ({
                ...prev,
                state: "error",
                error: "请输入有效的B站视频链接",
            }));
            return;
        }

        // Set loading state
        setInternalState(prev => ({
            ...prev,
            state: "loading",
            error: null,
        }));

        try {
            const result = await parseVideoUrl(url);
            setInternalState(prev => ({
                ...prev,
                state: "success",
                result,
            }));
        } catch (err) {
            const error = err as { code?: string; message?: string };
            setInternalState(prev => ({
                ...prev,
                state: "error",
                error: error.message || "解析失败，请稍后重试",
            }));
        }
    }, [internalState]);

    const handleRetry = useCallback(() => {
        setInternalState(prev => ({
            ...prev,
            state: "input",
            error: null,
        }));
    }, []);

    const handleClose = useCallback(() => {
        // Prevent closing during loading state (Requirement 4.4)
        if (internalState.state === "loading") {
            return;
        }
        onClose();
    }, [internalState.state, onClose]);

    const handleBackdropClick = useCallback(() => {
        handleClose();
    }, [handleClose]);

    // Prevent wheel events from propagating to Lenis
    const handleWheel = useCallback((e: React.WheelEvent) => {
        e.stopPropagation();
    }, []);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            onWheel={handleWheel}
        >
            {/* Backdrop with blur (Requirement 4.3) */}
            <div
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                onClick={handleBackdropClick}
            />

            {/* Modal with rounded corners (1.5rem) and warm colors (Requirement 4.3) */}
            <Card className="relative z-10 w-full max-w-lg mx-4 max-h-[90vh] overflow-hidden card-bilirecipe border-0 bg-card">
                <CardHeader className="flex flex-row items-center justify-between border-b border-border/50">
                    <CardTitle className="text-xl flex items-center gap-2">
                        <Play className="h-5 w-5 text-primary" />
                        视频解析
                    </CardTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleClose}
                        disabled={internalState.state === "loading"}
                        className={cn(
                            internalState.state === "loading" && "opacity-50 cursor-not-allowed"
                        )}
                    >
                        <X className="h-5 w-5" />
                    </Button>
                </CardHeader>

                <CardContent className="p-6 overflow-y-auto max-h-[70vh] scrollbar-hide overscroll-contain">
                    {/* Auth Required State */}
                    {internalState.state === "auth_required" && (
                        <div className="flex flex-col items-center justify-center py-8 space-y-4">
                            <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                                <LogIn className="h-8 w-8 text-primary" />
                            </div>
                            <p className="text-lg font-medium text-foreground">请先登录</p>
                            <p className="text-sm text-muted-foreground text-center">
                                登录后即可使用视频解析功能
                            </p>
                            <Button
                                onClick={() => {
                                    onClose();
                                    router.push("/login");
                                }}
                                className="rounded-xl bg-gradient-warm hover:opacity-90"
                            >
                                <LogIn className="h-4 w-4 mr-2" />
                                去登录
                            </Button>
                        </div>
                    )}

                    {/* Input State (Requirement 1.1) */}
                    {internalState.state === "input" && (
                        <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                                粘贴B站视频链接，自动解析生成食谱
                            </p>
                            <div className="space-y-2">
                                <Input
                                    type="text"
                                    placeholder="https://www.bilibili.com/video/BV..."
                                    value={internalState.url}
                                    onChange={(e) => setInternalState(prev => ({
                                        ...prev,
                                        url: e.target.value,
                                    }))}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && internalState.url.trim()) {
                                            handleSubmit();
                                        }
                                    }}
                                    className="rounded-xl"
                                />
                            </div>
                            <Button
                                onClick={handleSubmit}
                                disabled={!internalState.url.trim()}
                                className="w-full bg-gradient-warm hover:opacity-90 rounded-xl"
                            >
                                开始解析
                            </Button>
                        </div>
                    )}

                    {/* Loading State (Requirement 2.1, 2.2) */}
                    {internalState.state === "loading" && (
                        <div className="flex flex-col items-center justify-center py-12 space-y-4">
                            <div className="relative">
                                <Loader2 className="h-12 w-12 text-primary animate-spin" />
                            </div>
                            <p className="text-lg font-medium text-foreground">正在解析视频...</p>
                            <p className="text-sm text-muted-foreground text-center">
                                正在获取字幕并生成食谱，请稍候
                            </p>
                        </div>
                    )}

                    {/* Error State (Requirement 2.3) */}
                    {internalState.state === "error" && (
                        <div className="flex flex-col items-center justify-center py-8 space-y-4">
                            <div className="h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
                                <X className="h-8 w-8 text-destructive" />
                            </div>
                            <p className="text-lg font-medium text-foreground">解析失败</p>
                            <p className="text-sm text-muted-foreground text-center">
                                {internalState.error}
                            </p>
                            <Button
                                onClick={handleRetry}
                                variant="outline"
                                className="rounded-xl"
                            >
                                <RefreshCw className="h-4 w-4 mr-2" />
                                重试
                            </Button>
                        </div>
                    )}

                    {/* Success State (Requirement 2.4, 3.1, 3.2, 3.3) */}
                    {internalState.state === "success" && internalState.result && (
                        <div className="space-y-6">
                            {/* Recipe Title */}
                            <div className="text-center">
                                <h3 className="text-xl font-bold text-foreground">
                                    {internalState.result.video_title}
                                </h3>
                            </div>

                            {/* Ingredients Section (Requirement 3.1) */}
                            {internalState.result.ingredients && internalState.result.ingredients.length > 0 && (
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <Apple className="h-5 w-5 text-primary" />
                                        <h4 className="font-semibold text-foreground">食材清单</h4>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {internalState.result.ingredients.map((ingredient, index) => (
                                            <div
                                                key={index}
                                                className="flex justify-between items-center p-2 rounded-lg bg-secondary/50"
                                            >
                                                <span className="text-sm text-foreground">{ingredient.name}</span>
                                                <span className="text-sm text-muted-foreground">{ingredient.amount}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Steps Section (Requirement 3.1) */}
                            {internalState.result.steps && internalState.result.steps.length > 0 && (
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <ChefHat className="h-5 w-5 text-primary" />
                                        <h4 className="font-semibold text-foreground">烹饪步骤</h4>
                                    </div>
                                    <div className="space-y-3">
                                        {internalState.result.steps.map((step, index) => (
                                            <div
                                                key={index}
                                                className="p-3 rounded-xl bg-secondary/30 border border-border/50"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className="flex-shrink-0 h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                                                        {step.step_number}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <Clock className="h-3 w-3 text-muted-foreground" />
                                                            <span className="text-xs text-muted-foreground">{step.time_range}</span>
                                                        </div>
                                                        <p className="text-sm text-foreground">{step.description}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Nutrition Section (Requirement 3.2) */}
                            {internalState.result.nutrition && Object.keys(internalState.result.nutrition).length > 0 && (
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg">📊</span>
                                        <h4 className="font-semibold text-foreground">营养信息</h4>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {Object.entries(internalState.result.nutrition).map(([key, value], index) => (
                                            <div
                                                key={index}
                                                className="flex justify-between items-center p-2 rounded-lg bg-secondary/50"
                                            >
                                                <span className="text-sm text-foreground">{key}</span>
                                                <span className="text-sm text-muted-foreground">{value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Tips Section (Requirement 3.3) */}
                            {internalState.result.tips && internalState.result.tips.length > 0 && (
                                <div className="space-y-3">
                                    <div className="flex items-center gap-2">
                                        <Lightbulb className="h-5 w-5 text-amber-500" />
                                        <h4 className="font-semibold text-foreground">小贴士</h4>
                                    </div>
                                    <div className="space-y-2">
                                        {internalState.result.tips.map((tip, index) => (
                                            <div
                                                key={index}
                                                className="flex items-start gap-2 p-2 rounded-lg bg-amber-500/10"
                                            >
                                                <span className="text-amber-500 text-sm">•</span>
                                                <p className="text-sm text-foreground">{tip}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Close Button (Requirement 3.4) */}
                            <Button
                                onClick={handleClose}
                                className="w-full bg-gradient-warm hover:opacity-90 rounded-xl"
                            >
                                完成
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
