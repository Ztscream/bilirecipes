"use client";

import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface RestrictionModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    currentRestrictions: string[];
    onUpdate: (restrictions: string[]) => void;
}

// Restriction options with warning icons (Requirement 6.3)
const RESTRICTIONS = [
    { id: "seafood", label: "海鲜", emoji: "🦐", warning: "过敏原" },
    { id: "peanut", label: "花生", emoji: "🥜", warning: "过敏原" },
    { id: "dairy", label: "乳制品", emoji: "🥛", warning: "乳糖不耐" },
    { id: "gluten", label: "麸质", emoji: "🌾", warning: "过敏原" },
    { id: "egg", label: "鸡蛋", emoji: "🥚", warning: "过敏原" },
    { id: "soy", label: "大豆", emoji: "🫘", warning: "过敏原" },
    { id: "spicy", label: "辣椒", emoji: "🌶️", warning: "刺激性" },
    { id: "alcohol", label: "酒精", emoji: "🍷", warning: "特殊限制" },
    { id: "pork", label: "猪肉", emoji: "🐷", warning: "宗教限制" },
    { id: "beef", label: "牛肉", emoji: "🐄", warning: "宗教限制" },
    { id: "onion", label: "葱蒜", emoji: "🧅", warning: "特殊限制" },
    { id: "msg", label: "味精", emoji: "🧂", warning: "健康考虑" },
];

export function RestrictionModal({
    open,
    onOpenChange,
    currentRestrictions,
    onUpdate,
}: RestrictionModalProps) {
    const [selected, setSelected] = useState<string[]>(currentRestrictions);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    // Reset selected when modal opens
    useEffect(() => {
        if (open) {
            setSelected(currentRestrictions);
            setError("");
        }
    }, [open, currentRestrictions]);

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
                body: JSON.stringify({ restrictions: selected }),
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
                    <CardTitle className="text-xl">编辑忌口设置</CardTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onOpenChange(false)}
                    >
                        <X className="h-5 w-5" />
                    </Button>
                </CardHeader>
                <CardContent className="space-y-4 overflow-y-auto max-h-[60vh] scrollbar-hide overscroll-contain">
                    {/* Warning notice */}
                    <div className="flex items-start gap-2 rounded-xl bg-destructive/10 p-3">
                        <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                        <p className="text-sm text-destructive">
                            请认真设置您的忌口信息，系统将在推荐食谱时避开这些食材
                        </p>
                    </div>

                    {/* Selected restrictions preview */}
                    {selected.length > 0 && (
                        <div className="flex flex-wrap gap-2 rounded-xl bg-destructive/5 p-3">
                            {selected.map((id) => {
                                const restriction = RESTRICTIONS.find((r) => r.id === id);
                                if (!restriction) return null;
                                return (
                                    <span
                                        key={id}
                                        className="inline-flex items-center gap-1 rounded-full bg-destructive px-3 py-1 text-sm text-white"
                                    >
                                        {restriction.emoji} {restriction.label}
                                        <button
                                            onClick={() => toggleSelection(id)}
                                            className="ml-1 rounded-full hover:bg-white/20"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                );
                            })}
                        </div>
                    )}

                    {/* Restriction grid */}
                    <div className="grid grid-cols-3 gap-3">
                        {RESTRICTIONS.map((restriction) => {
                            const isSelected = selected.includes(restriction.id);
                            return (
                                <button
                                    key={restriction.id}
                                    onClick={() => toggleSelection(restriction.id)}
                                    className={cn(
                                        "flex flex-col items-center gap-1 rounded-2xl border-2 p-3 transition-all duration-200",
                                        isSelected
                                            ? "border-destructive bg-destructive/10 scale-[1.02]"
                                            : "border-border bg-card hover:border-destructive/50 hover:bg-destructive/5"
                                    )}
                                >
                                    <span className="text-3xl">{restriction.emoji}</span>
                                    <span
                                        className={cn(
                                            "text-sm font-semibold",
                                            isSelected ? "text-destructive" : "text-foreground"
                                        )}
                                    >
                                        {restriction.label}
                                    </span>
                                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                        <AlertTriangle className="h-3 w-3" />
                                        {restriction.warning}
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
