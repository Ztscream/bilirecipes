"use client";

import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface PreferenceModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    currentPreferences: string[];
    onUpdate: (preferences: string[]) => void;
}

// Same taste styles as onboarding (Requirement 6.2)
const TASTE_STYLES = [
    { id: "sichuan", label: "川菜", emoji: "🌶️", description: "麻辣鲜香" },
    { id: "cantonese", label: "粤菜", emoji: "🥢", description: "清淡鲜美" },
    { id: "jiangsu", label: "苏菜", emoji: "🍜", description: "甜糯精细" },
    { id: "shandong", label: "鲁菜", emoji: "🍲", description: "咸鲜醇厚" },
    { id: "hunan", label: "湘菜", emoji: "🔥", description: "香辣酸爽" },
    { id: "fujian", label: "闽菜", emoji: "🦐", description: "鲜香清淡" },
    { id: "zhejiang", label: "浙菜", emoji: "🐟", description: "鲜嫩软滑" },
    { id: "anhui", label: "徽菜", emoji: "🍖", description: "重油重色" },
    { id: "japanese", label: "日料", emoji: "🍣", description: "精致清淡" },
    { id: "korean", label: "韩餐", emoji: "🥘", description: "酸辣开胃" },
    { id: "western", label: "西餐", emoji: "🍝", description: "浓郁多样" },
    { id: "dessert", label: "甜点", emoji: "🍰", description: "甜蜜幸福" },
];

export function PreferenceModal({
    open,
    onOpenChange,
    currentPreferences,
    onUpdate,
}: PreferenceModalProps) {
    const [selected, setSelected] = useState<string[]>(currentPreferences);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    // Reset selected when modal opens
    useEffect(() => {
        if (open) {
            setSelected(currentPreferences);
            setError("");
        }
    }, [open, currentPreferences]);

    const toggleSelection = useCallback((id: string) => {
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    }, []);

    const handleSave = useCallback(async () => {
        setIsLoading(true);
        setError("");

        const token = localStorage.getItem("token");
        if (!token) {
            setError("请先登录");
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch("http://localhost:8000/users/me/preferences", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ taste_style: selected }),
            });

            const result = await response.json();

            if (result.code === 0) {
                onUpdate(selected);
                onOpenChange(false);
            } else {
                setError(result.msg || "保存失败");
            }
        } catch {
            setError("网络错误，请重试");
        } finally {
            setIsLoading(false);
        }
    }, [selected, onUpdate, onOpenChange]);

    // Prevent wheel events from propagating to Lenis
    const handleWheel = useCallback((e: React.WheelEvent) => {
        e.stopPropagation();
    }, []);

    if (!open) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            onWheel={handleWheel}
        >
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                onClick={() => onOpenChange(false)}
            />

            {/* Modal */}
            <Card className="relative z-10 w-full max-w-md mx-4 max-h-[90vh] overflow-hidden card-bilirecipe border-0 bg-card">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-xl">编辑口味偏好</CardTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onOpenChange(false)}
                    >
                        <X className="h-5 w-5" />
                    </Button>
                </CardHeader>
                <CardContent className="space-y-4 overflow-y-auto max-h-[60vh] scrollbar-hide overscroll-contain">
                    {/* Selected tags preview */}
                    {selected.length > 0 && (
                        <div className="flex flex-wrap gap-2 rounded-xl bg-primary/10 p-3">
                            {selected.map((id) => {
                                const style = TASTE_STYLES.find((s) => s.id === id);
                                if (!style) return null;
                                return (
                                    <span
                                        key={id}
                                        className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground"
                                    >
                                        {style.emoji} {style.label}
                                        <button
                                            onClick={() => toggleSelection(id)}
                                            className="ml-1 rounded-full hover:bg-primary-foreground/20"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                );
                            })}
                        </div>
                    )}

                    {/* Cuisine style grid */}
                    <div className="grid grid-cols-3 gap-3">
                        {TASTE_STYLES.map((style) => {
                            const isSelected = selected.includes(style.id);
                            return (
                                <button
                                    key={style.id}
                                    onClick={() => toggleSelection(style.id)}
                                    className={cn(
                                        "flex flex-col items-center gap-1 rounded-2xl border-2 p-3 transition-all duration-200",
                                        isSelected
                                            ? "border-primary bg-primary/10 scale-[1.02]"
                                            : "border-border bg-card hover:border-primary/50 hover:bg-primary/5"
                                    )}
                                >
                                    <span className="text-3xl">{style.emoji}</span>
                                    <span
                                        className={cn(
                                            "text-sm font-semibold",
                                            isSelected ? "text-primary" : "text-foreground"
                                        )}
                                    >
                                        {style.label}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {style.description}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {error && (
                        <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                            {error}
                        </div>
                    )}

                    <div className="flex gap-3 pt-2">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="flex-1"
                        >
                            取消
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={isLoading}
                            className="flex-1"
                        >
                            {isLoading ? "保存中..." : "保存"}
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
