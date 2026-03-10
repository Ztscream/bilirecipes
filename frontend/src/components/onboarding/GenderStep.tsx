"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { AvatarUpload } from "@/components/ui/AvatarUpload";
import type { OnboardingData } from "@/app/onboarding/page";

interface GenderStepProps {
    data: OnboardingData;
    updateData: (updates: Partial<OnboardingData>) => void;
    onNext: () => void;
    onBack: () => void;
}

const GENDERS = [
    {
        value: "male" as const,
        label: "男",
        emoji: "👨",
        description: "男性用户",
    },
    {
        value: "female" as const,
        label: "女",
        emoji: "👩",
        description: "女性用户",
    },
];

export function GenderStep({ data, updateData, onNext, onBack }: GenderStepProps) {
    const [selected, setSelected] = useState<"male" | "female" | null>(data.gender);
    const [avatarFile, setAvatarFile] = useState<File | null>(data.avatarFile || null);

    const handleSelect = useCallback((gender: "male" | "female") => {
        setSelected(gender);
    }, []);

    const handleAvatarChange = useCallback((file: File | null) => {
        setAvatarFile(file);
        updateData({ avatarFile: file });
    }, [updateData]);

    const handleNext = useCallback(() => {
        if (selected) {
            updateData({ gender: selected, avatarFile });
            onNext();
        }
    }, [selected, avatarFile, updateData, onNext]);

    return (
        <Card className="border-0 bg-card/90 backdrop-blur-sm card-bilirecipe">
            <CardHeader>
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <CardTitle className="text-2xl">选择性别</CardTitle>
                        <p className="text-muted-foreground">帮助我们为您推荐更合适的食谱</p>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-6">
                {/* Avatar Upload Section */}
                <div className="flex justify-center">
                    <AvatarUpload
                        defaultIcon={selected || "male"}
                        onAvatarChange={handleAvatarChange}
                        showHint={true}
                        size="lg"
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    {GENDERS.map((gender) => (
                        <button
                            key={gender.value}
                            onClick={() => handleSelect(gender.value)}
                            className={cn(
                                "group relative flex flex-col items-center justify-center gap-3 rounded-3xl border-2 p-8 transition-all duration-300",
                                selected === gender.value
                                    ? "border-primary bg-primary/10 scale-[1.02] shadow-lg"
                                    : "border-border bg-card hover:border-primary/50 hover:bg-primary/5"
                            )}
                        >
                            {/* Selection indicator */}
                            <div
                                className={cn(
                                    "absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full transition-all",
                                    selected === gender.value
                                        ? "bg-primary text-primary-foreground"
                                        : "bg-muted"
                                )}
                            >
                                {selected === gender.value && (
                                    <svg
                                        className="h-4 w-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M5 13l4 4L19 7"
                                        />
                                    </svg>
                                )}
                            </div>

                            {/* Emoji */}
                            <span className="text-6xl transition-transform duration-300 group-hover:scale-110">
                                {gender.emoji}
                            </span>

                            {/* Label */}
                            <span
                                className={cn(
                                    "text-2xl font-bold transition-colors",
                                    selected === gender.value ? "text-primary" : "text-foreground"
                                )}
                            >
                                {gender.label}
                            </span>
                        </button>
                    ))}
                </div>

                <Button
                    onClick={handleNext}
                    disabled={!selected}
                    className="h-12 w-full text-lg"
                >
                    下一步
                </Button>
            </CardContent>
        </Card>
    );
}
