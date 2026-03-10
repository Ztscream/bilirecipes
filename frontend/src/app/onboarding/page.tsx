"use client";

import { useState, useCallback } from "react";
import {
    OnboardingLayout,
    PhoneStep,
    PasswordStep,
    GenderStep,
    TasteStep,
    RestrictionStep,
    CompleteStep,
} from "@/components/onboarding";

export interface OnboardingData {
    phone: string;
    password: string;
    nickname: string;
    gender: "male" | "female" | null;
    tasteStyle: string[];
    restrictions: string[];
    avatarFile?: File | null;
}

const STEPS = [
    { id: "phone", title: "手机号" },
    { id: "password", title: "密码设置" },
    { id: "gender", title: "性别" },
    { id: "taste", title: "口味偏好" },
    { id: "restriction", title: "忌口" },
    { id: "complete", title: "完成" },
] as const;

export default function OnboardingPage() {
    const [currentStep, setCurrentStep] = useState(0);
    const [data, setData] = useState<OnboardingData>({
        phone: "",
        password: "",
        nickname: "",
        gender: null,
        tasteStyle: [],
        restrictions: [],
        avatarFile: null,
    });

    const updateData = useCallback((updates: Partial<OnboardingData>) => {
        setData((prev) => ({ ...prev, ...updates }));
    }, []);

    const nextStep = useCallback(() => {
        setCurrentStep((prev) => Math.min(prev + 1, STEPS.length - 1));
    }, []);

    const prevStep = useCallback(() => {
        setCurrentStep((prev) => Math.max(prev - 1, 0));
    }, []);


    const renderStep = () => {
        switch (currentStep) {
            case 0:
                return (
                    <PhoneStep
                        data={data}
                        updateData={updateData}
                        onNext={nextStep}
                    />
                );
            case 1:
                return (
                    <PasswordStep
                        data={data}
                        updateData={updateData}
                        onNext={nextStep}
                        onBack={prevStep}
                    />
                );
            case 2:
                return (
                    <GenderStep
                        data={data}
                        updateData={updateData}
                        onNext={nextStep}
                        onBack={prevStep}
                    />
                );
            case 3:
                return (
                    <TasteStep
                        data={data}
                        updateData={updateData}
                        onNext={nextStep}
                        onBack={prevStep}
                    />
                );
            case 4:
                return (
                    <RestrictionStep
                        data={data}
                        updateData={updateData}
                        onNext={nextStep}
                        onBack={prevStep}
                    />
                );
            case 5:
                return <CompleteStep data={data} />;
            default:
                return null;
        }
    };

    return (
        <OnboardingLayout
            currentStep={currentStep}
            totalSteps={STEPS.length}
            stepTitle={STEPS[currentStep].title}
        >
            {renderStep()}
        </OnboardingLayout>
    );
}
