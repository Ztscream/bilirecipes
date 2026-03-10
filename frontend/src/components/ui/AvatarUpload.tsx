"use client";

import { useState, useRef, useCallback } from "react";
import { Camera, X } from "lucide-react";
import { cn } from "@/lib/utils";

// Valid image types and max file size (5MB)
const VALID_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export interface AvatarUploadProps {
    currentAvatar?: string;
    defaultIcon: "male" | "female";
    onAvatarChange: (file: File | null) => void;
    showHint?: boolean;
    size?: "sm" | "md" | "lg";
    disabled?: boolean;
}

interface ValidationResult {
    valid: boolean;
    error?: string;
}

/**
 * Validates a file for avatar upload
 * @param file - The file to validate
 * @returns ValidationResult with valid status and optional error message
 */
export function validateAvatarFile(file: File): ValidationResult {
    // Check file type
    if (!VALID_IMAGE_TYPES.includes(file.type)) {
        return {
            valid: false,
            error: "请选择图片文件（jpg, png, gif, webp）",
        };
    }

    // Check file size
    if (file.size > MAX_FILE_SIZE) {
        return {
            valid: false,
            error: "图片大小不能超过5MB",
        };
    }

    return { valid: true };
}

const SIZE_CLASSES = {
    sm: "h-16 w-16 text-3xl",
    md: "h-24 w-24 text-5xl",
    lg: "h-32 w-32 text-6xl",
};

const CAMERA_SIZE_CLASSES = {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-10 w-10",
};

const CAMERA_ICON_CLASSES = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5",
};

export function AvatarUpload({
    currentAvatar,
    defaultIcon,
    onAvatarChange,
    showHint = true,
    size = "lg",
    disabled = false,
}: AvatarUploadProps) {
    const [preview, setPreview] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const genderEmoji = defaultIcon === "male" ? "👨" : "👩";

    const handleClick = useCallback(() => {
        if (!disabled) {
            fileInputRef.current?.click();
        }
    }, [disabled]);

    const handleFileChange = useCallback(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0];
            setError(null);

            if (!file) {
                return;
            }

            // Validate file
            const validation = validateAvatarFile(file);
            if (!validation.valid) {
                setError(validation.error || "文件无效");
                // Clear the input
                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }
                return;
            }

            // Create preview URL
            const previewUrl = URL.createObjectURL(file);
            setPreview(previewUrl);
            onAvatarChange(file);
        },
        [onAvatarChange]
    );

    const handleClear = useCallback(
        (e: React.MouseEvent) => {
            e.stopPropagation();
            setPreview(null);
            setError(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            onAvatarChange(null);
        },
        [onAvatarChange]
    );

    // Determine what to display
    const displayImage = preview || currentAvatar;

    return (
        <div className="flex flex-col items-center gap-2">
            {/* Avatar container */}
            <div
                onClick={handleClick}
                className={cn(
                    "relative flex items-center justify-center rounded-full cursor-pointer transition-all duration-300",
                    "bg-primary/10 hover:bg-primary/20",
                    "border-2 border-dashed border-primary/30 hover:border-primary/50",
                    SIZE_CLASSES[size],
                    disabled && "opacity-50 cursor-not-allowed hover:bg-primary/10 hover:border-primary/30"
                )}
            >
                {displayImage ? (
                    <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={displayImage}
                            alt="头像预览"
                            className="h-full w-full rounded-full object-cover"
                        />
                        {/* Clear button */}
                        {!disabled && (
                            <button
                                onClick={handleClear}
                                className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-md hover:bg-destructive/90 transition-colors"
                                aria-label="清除头像"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </>
                ) : (
                    /* Default gender icon */
                    <span className="select-none">{genderEmoji}</span>
                )}

                {/* Camera overlay icon */}
                {!displayImage && !disabled && (
                    <div
                        className={cn(
                            "absolute bottom-0 right-0 flex items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md",
                            CAMERA_SIZE_CLASSES[size]
                        )}
                    >
                        <Camera className={CAMERA_ICON_CLASSES[size]} />
                    </div>
                )}
            </div>

            {/* Hidden file input */}
            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                onChange={handleFileChange}
                className="hidden"
                disabled={disabled}
            />

            {/* Hint text */}
            {showHint && !error && (
                <p className="text-sm text-muted-foreground">
                    点击上传头像（可选）
                </p>
            )}

            {/* Error message */}
            {error && (
                <p className="text-sm text-destructive">{error}</p>
            )}
        </div>
    );
}
