"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface OnboardingLayoutProps {
    children: ReactNode;
    currentStep: number;
    totalSteps: number;
    stepTitle: string;
}

export function OnboardingLayout({
    children,
    currentStep,
    totalSteps,
    stepTitle,
}: OnboardingLayoutProps) {
    const progress = ((currentStep + 1) / totalSteps) * 100;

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

            {/* Content container */}
            <div className="relative z-10 flex min-h-screen flex-col">
                {/* Progress indicator */}
                <div className="w-full px-6 pt-6">
                    <div className="mx-auto max-w-md">
                        {/* Step indicator dots */}
                        <div className="mb-4 flex items-center justify-center gap-2">
                            {Array.from({ length: totalSteps }).map((_, index) => (
                                <div
                                    key={index}
                                    className={cn(
                                        "h-2 rounded-full transition-all duration-300",
                                        index === currentStep
                                            ? "w-8 bg-primary"
                                            : index < currentStep
                                                ? "w-2 bg-primary/60"
                                                : "w-2 bg-muted-foreground/30"
                                    )}
                                />
                            ))}
                        </div>

                        {/* Progress bar */}
                        <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                            <div
                                className="h-full rounded-full bg-primary transition-all duration-500 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>

                        {/* Step title */}
                        <p className="mt-3 text-center text-sm text-muted-foreground">
                            步骤 {currentStep + 1}/{totalSteps} · {stepTitle}
                        </p>
                    </div>
                </div>

                {/* Main content area */}
                <div className="flex flex-1 items-center justify-center px-6 py-8">
                    <div className="w-full max-w-md">{children}</div>
                </div>
            </div>
        </div>
    );
}
