"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OnboardingData } from "@/app/onboarding/page";

interface RestrictionStepProps {
    data: OnboardingData;
    updateData: (updates: Partial<OnboardingData>) => void;
    onNext: () => void;
    onBack: () => void;
}

// Restriction options with warning icons
const RESTRICTIONS = [
    { id: "seafood", label: "海鲜过敏", emoji: "🦐", warning: true },
    { id: "peanut", label: "花生过敏", emoji: "🥜", warning: true },
    { id: "lactose", label: "乳糖不耐", emoji: "🥛", warning: true },
    { id: "gluten", label: "麸质过敏", emoji: "🌾", warning: true },
    { id: "vegetarian", label: "素食主义", emoji: "🥬", warning: false },
    { id: "vegan", label: "纯素食", emoji: "🌱", warning: false },
    { id: "halal", label: "清真", emoji: "☪️", warning: false },
    { id: "spicy", label: "不吃辣", emoji: "🌶️", warning: false },
    { id: "cilantro", label: "不吃香菜", emoji: "🌿", warning: false },
    { id: "onion", label: "不吃葱蒜", emoji: "🧅", warning: false },
    { id: "egg", label: "鸡蛋过敏", emoji: "🥚", warning: true },
    { id: "soy", label: "大豆过敏", emoji: "🫘", warning: true },
];

export function RestrictionStep({ data, updateData, onNext, onBack }: RestrictionStepProps) {
    const [selected, setSelected] = useState<string[]>(data.restrictions);

    const toggleSelection = useCallback((id: string) => {
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    }, []);


    const handleNext = useCallback(() => {
        updateData({ restrictions: selected });
        onNext();
    }, [selected, updateData, onNext]);

    return (
        <Card className="border-0 bg-card/90 backdrop-blur-sm card-bilirecipe">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <CardTitle className="text-2xl">忌口设置</CardTitle>
                        <p className="text-muted-foreground">选择您的饮食限制（可多选）</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Selected restrictions summary */}
                {selected.length > 0 && (
                    <div className="flex items-center gap-2 rounded-xl bg-yellow-500/10 p-3 text-sm">
                        <AlertTriangle className="h-4 w-4 text-yellow-600" />
                        <span className="text-yellow-700 dark:text-yellow-400">
                            已选择 {selected.length} 项忌口，我们会为您过滤相关食谱
                        </span>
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
                                    "relative flex flex-col items-center gap-1 rounded-2xl border-2 p-3 transition-all duration-200",
                                    isSelected
                                        ? "border-primary bg-primary/10 scale-[1.02]"
                                        : "border-border bg-card hover:border-primary/50 hover:bg-primary/5"
                                )}
                            >
                                {/* Warning indicator for allergies */}
                                {restriction.warning && (
                                    <div className="absolute -right-1 -top-1">
                                        <AlertTriangle className="h-4 w-4 text-yellow-500" />
                                    </div>
                                )}
                                <span className="text-2xl">{restriction.emoji}</span>
                                <span
                                    className={cn(
                                        "text-xs font-semibold",
                                        isSelected ? "text-primary" : "text-foreground"
                                    )}
                                >
                                    {restriction.label}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <Button onClick={handleNext} className="h-12 w-full text-lg">
                    {selected.length > 0 ? "完成设置" : "跳过"}
                </Button>
            </CardContent>
        </Card>
    );
}
