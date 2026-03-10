"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OnboardingData } from "@/app/onboarding/page";

interface TasteStepProps {
    data: OnboardingData;
    updateData: (updates: Partial<OnboardingData>) => void;
    onNext: () => void;
    onBack: () => void;
}

// 12 cuisine style cards as per Requirements 1.4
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

export function TasteStep({ data, updateData, onNext, onBack }: TasteStepProps) {
    const [selected, setSelected] = useState<string[]>(data.tasteStyle);

    const toggleSelection = useCallback((id: string) => {
        setSelected((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    }, []);

    const removeSelection = useCallback((id: string) => {
        setSelected((prev) => prev.filter((item) => item !== id));
    }, []);


    const handleNext = useCallback(() => {
        updateData({ tasteStyle: selected });
        onNext();
    }, [selected, updateData, onNext]);

    const selectedStyles = TASTE_STYLES.filter((style) => selected.includes(style.id));

    return (
        <Card className="border-0 bg-card/90 backdrop-blur-sm card-bilirecipe">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <CardTitle className="text-2xl">口味偏好</CardTitle>
                        <p className="text-muted-foreground">选择您喜欢的菜系（可多选）</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Floating selected tags */}
                {selectedStyles.length > 0 && (
                    <div className="flex flex-wrap gap-2 rounded-xl bg-primary/10 p-3">
                        {selectedStyles.map((style) => (
                            <span
                                key={style.id}
                                className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-sm text-primary-foreground"
                            >
                                {style.emoji} {style.label}
                                <button
                                    onClick={() => removeSelection(style.id)}
                                    className="ml-1 rounded-full hover:bg-primary-foreground/20"
                                >
                                    <X className="h-3 w-3" />
                                </button>
                            </span>
                        ))}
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
                                <span className="text-xs text-muted-foreground">{style.description}</span>
                            </button>
                        );
                    })}
                </div>

                <Button onClick={handleNext} className="h-12 w-full text-lg">
                    {selected.length > 0 ? "下一步" : "跳过"}
                </Button>
            </CardContent>
        </Card>
    );
}
