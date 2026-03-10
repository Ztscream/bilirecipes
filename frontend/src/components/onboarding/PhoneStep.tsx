"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { OnboardingData } from "@/app/onboarding/page";

interface PhoneStepProps {
    data: OnboardingData;
    updateData: (updates: Partial<OnboardingData>) => void;
    onNext: () => void;
}

// Chinese phone number regex
const PHONE_REGEX = /^1[3-9]\d{9}$/;

export function PhoneStep({ data, updateData, onNext }: PhoneStepProps) {
    const [phone, setPhone] = useState(data.phone);
    const [error, setError] = useState("");

    const isPhoneValid = PHONE_REGEX.test(phone);

    const handleNext = useCallback(() => {
        if (!isPhoneValid) {
            setError("请输入正确的手机号");
            return;
        }
        setError("");
        updateData({ phone });
        onNext();
    }, [isPhoneValid, phone, updateData, onNext]);

    return (
        <Card className="border-0 bg-card/90 backdrop-blur-sm card-bilirecipe">
            <CardHeader className="text-center">
                <CardTitle className="text-2xl">欢迎加入 BiliRecipe</CardTitle>
                <p className="text-muted-foreground">输入手机号开始您的美食之旅</p>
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
                        className="h-12 text-lg"
                    />
                </div>

                {error && <p className="text-sm text-destructive">{error}</p>}

                <Button
                    onClick={handleNext}
                    disabled={!isPhoneValid}
                    className="h-12 w-full text-lg"
                >
                    下一步
                </Button>
            </CardContent>
        </Card>
    );
}
