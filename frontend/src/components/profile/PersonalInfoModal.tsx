"use client";

import { useState, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { X, Eye, EyeOff, Phone, Lock, Camera, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface UserProfile {
    id: number;
    account: string;
    nickname: string;
    gender: string;
    avatar_url?: string;
    taste_style: string[];
    restrictions: string[];
}

interface PersonalInfoModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    currentProfile: UserProfile;
    onUpdate: (updates: Partial<UserProfile>) => void;
}

// Valid image types and max file size (5MB)
const VALID_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

/**
 * Masks a phone number by replacing middle 4 digits with asterisks
 * @param phone - 11-digit phone number string
 * @returns Masked phone number (e.g., "138****8001")
 */
export function maskPhoneNumber(phone: string): string {
    if (!phone || phone.length !== 11) {
        return phone;
    }
    return phone.slice(0, 3) + "****" + phone.slice(7);
}

/**
 * Validates a Chinese mobile phone number
 * @param phone - Phone number string to validate
 * @returns Object with valid status and optional error message
 */
export function validatePhoneNumber(phone: string): { valid: boolean; error?: string } {
    if (!phone || phone.length !== 11) {
        return { valid: false, error: "请输入11位手机号码" };
    }

    // Check if all digits
    if (!/^\d{11}$/.test(phone)) {
        return { valid: false, error: "手机号码只能包含数字" };
    }

    // Check valid Chinese mobile prefixes (13x, 14x, 15x, 16x, 17x, 18x, 19x)
    const validPrefixes = ["13", "14", "15", "16", "17", "18", "19"];
    const prefix = phone.slice(0, 2);
    if (!validPrefixes.includes(prefix)) {
        return { valid: false, error: "请输入正确的手机号码" };
    }

    return { valid: true };
}

/**
 * Validates password requirements (8+ characters, letters and numbers)
 * @param password - Password string to validate
 * @returns Object with valid status and optional error message
 */
export function validatePassword(password: string): { valid: boolean; error?: string } {
    if (!password || password.length < 8) {
        return { valid: false, error: "密码至少需要8个字符" };
    }

    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /\d/.test(password);

    if (!hasLetter || !hasNumber) {
        return { valid: false, error: "密码需要包含字母和数字" };
    }

    return { valid: true };
}

type ActiveSection = "phone" | "avatar" | "password" | null;

export function PersonalInfoModal({
    open,
    onOpenChange,
    currentProfile,
    onUpdate,
}: PersonalInfoModalProps) {
    const [activeSection, setActiveSection] = useState<ActiveSection>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Phone state
    const [newPhone, setNewPhone] = useState("");
    const [phoneError, setPhoneError] = useState("");

    // Avatar state
    const [avatarFile, setAvatarFile] = useState<File | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [avatarError, setAvatarError] = useState("");

    // Password state
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordError, setPasswordError] = useState("");

    const genderEmoji = currentProfile.gender === "male" ? "👨" : "👩";

    // Reset state when modal opens/closes
    useEffect(() => {
        if (open) {
            setActiveSection(null);
            setError("");
            setSuccess("");
            setNewPhone("");
            setPhoneError("");
            setAvatarFile(null);
            setAvatarPreview(null);
            setAvatarError("");
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setPasswordError("");
        }
    }, [open]);

    // Get auth token
    const getToken = useCallback(() => {
        return localStorage.getItem("token");
    }, []);

    // Handle phone update
    const handlePhoneUpdate = useCallback(async () => {
        setPhoneError("");
        setError("");
        setSuccess("");

        const validation = validatePhoneNumber(newPhone);
        if (!validation.valid) {
            setPhoneError(validation.error || "手机号码无效");
            return;
        }

        const token = getToken();
        if (!token) {
            setError("请先登录");
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch("http://localhost:8000/users/phone", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ new_phone: newPhone }),
            });

            const result = await response.json();

            if (result.code === 0) {
                setSuccess("手机号码修改成功");
                onUpdate({ account: maskPhoneNumber(newPhone) });
                setActiveSection(null);
                setNewPhone("");
            } else {
                setPhoneError(result.msg || "修改失败");
            }
        } catch {
            setError("网络错误，请重试");
        } finally {
            setIsLoading(false);
        }
    }, [newPhone, getToken, onUpdate]);

    // Handle avatar file selection
    const handleAvatarSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        setAvatarError("");

        if (!file) return;

        // Validate file type
        if (!VALID_IMAGE_TYPES.includes(file.type)) {
            setAvatarError("请选择图片文件（jpg, png, gif, webp）");
            return;
        }

        // Validate file size
        if (file.size > MAX_FILE_SIZE) {
            setAvatarError("图片大小不能超过5MB");
            return;
        }

        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
    }, []);

    // Handle avatar upload
    const handleAvatarUpload = useCallback(async () => {
        if (!avatarFile) {
            setAvatarError("请先选择图片");
            return;
        }

        const token = getToken();
        if (!token) {
            setError("请先登录");
            return;
        }

        setIsLoading(true);
        setError("");
        setSuccess("");

        try {
            const formData = new FormData();
            formData.append("file", avatarFile);

            const response = await fetch("http://localhost:8000/users/avatar", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            const result = await response.json();

            if (result.code === 0) {
                setSuccess("头像更新成功");
                onUpdate({ avatar_url: result.data.avatar_url });
                setActiveSection(null);
                setAvatarFile(null);
                setAvatarPreview(null);
            } else {
                setAvatarError(result.msg || "上传失败");
            }
        } catch {
            setError("网络错误，请重试");
        } finally {
            setIsLoading(false);
        }
    }, [avatarFile, getToken, onUpdate]);

    // Handle avatar reset to default
    const handleAvatarReset = useCallback(async () => {
        const token = getToken();
        if (!token) {
            setError("请先登录");
            return;
        }

        setIsLoading(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch("http://localhost:8000/users/avatar", {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (result.code === 0) {
                setSuccess("已恢复默认头像");
                onUpdate({ avatar_url: undefined });
                setActiveSection(null);
            } else {
                setAvatarError(result.msg || "重置失败");
            }
        } catch {
            setError("网络错误，请重试");
        } finally {
            setIsLoading(false);
        }
    }, [getToken, onUpdate]);

    // Handle password change
    const handlePasswordChange = useCallback(async () => {
        setPasswordError("");
        setError("");
        setSuccess("");

        // Validate current password is provided
        if (!currentPassword) {
            setPasswordError("请输入当前密码");
            return;
        }

        // Validate new password
        const validation = validatePassword(newPassword);
        if (!validation.valid) {
            setPasswordError(validation.error || "新密码无效");
            return;
        }

        // Validate password confirmation
        if (newPassword !== confirmPassword) {
            setPasswordError("两次输入的密码不一致");
            return;
        }

        const token = getToken();
        if (!token) {
            setError("请先登录");
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch("http://localhost:8000/users/password", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    current_password: currentPassword,
                    new_password: newPassword,
                }),
            });

            const result = await response.json();

            if (result.code === 0) {
                setSuccess("密码修改成功");
                setActiveSection(null);
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
            } else {
                setPasswordError(result.msg || "修改失败");
            }
        } catch {
            setError("网络错误，请重试");
        } finally {
            setIsLoading(false);
        }
    }, [currentPassword, newPassword, confirmPassword, getToken]);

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
                    <CardTitle className="text-xl">个人信息</CardTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onOpenChange(false)}
                    >
                        <X className="h-5 w-5" />
                    </Button>
                </CardHeader>
                <CardContent className="space-y-4 overflow-y-auto max-h-[70vh] scrollbar-hide overscroll-contain">
                    {/* Success message */}
                    {success && (
                        <div className="rounded-lg bg-green-500/10 p-3 text-sm text-green-600">
                            {success}
                        </div>
                    )}

                    {/* Global error message */}
                    {error && (
                        <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                            {error}
                        </div>
                    )}

                    {/* Phone Number Section */}
                    <div className="rounded-xl border border-border p-4">
                        <button
                            onClick={() => setActiveSection(activeSection === "phone" ? null : "phone")}
                            className="flex w-full items-center justify-between"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                    <Phone className="h-5 w-5 text-primary" />
                                </div>
                                <div className="text-left">
                                    <p className="font-medium">手机号码</p>
                                    <p className="text-sm text-muted-foreground">
                                        {currentProfile.account}
                                    </p>
                                </div>
                            </div>
                            <span className="text-sm text-primary">修改</span>
                        </button>

                        {activeSection === "phone" && (
                            <div className="mt-4 space-y-3">
                                <Input
                                    type="tel"
                                    placeholder="请输入新手机号码"
                                    value={newPhone}
                                    onChange={(e) => setNewPhone(e.target.value)}
                                    maxLength={11}
                                    className={cn(phoneError && "border-destructive")}
                                />
                                {phoneError && (
                                    <p className="text-sm text-destructive">{phoneError}</p>
                                )}
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setActiveSection(null);
                                            setNewPhone("");
                                            setPhoneError("");
                                        }}
                                        className="flex-1"
                                        disabled={isLoading}
                                    >
                                        取消
                                    </Button>
                                    <Button
                                        onClick={handlePhoneUpdate}
                                        disabled={isLoading || !newPhone}
                                        className="flex-1"
                                    >
                                        {isLoading ? "保存中..." : "保存"}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Avatar Section */}
                    <div className="rounded-xl border border-border p-4">
                        <button
                            onClick={() => setActiveSection(activeSection === "avatar" ? null : "avatar")}
                            className="flex w-full items-center justify-between"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 overflow-hidden">
                                    {currentProfile.avatar_url ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={currentProfile.avatar_url}
                                            alt="头像"
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-xl">{genderEmoji}</span>
                                    )}
                                </div>
                                <div className="text-left">
                                    <p className="font-medium">头像</p>
                                    <p className="text-sm text-muted-foreground">
                                        {currentProfile.avatar_url ? "已设置自定义头像" : "使用默认头像"}
                                    </p>
                                </div>
                            </div>
                            <span className="text-sm text-primary">修改</span>
                        </button>

                        {activeSection === "avatar" && (
                            <div className="mt-4 space-y-3">
                                {/* Avatar preview */}
                                <div className="flex justify-center">
                                    <div className="relative h-24 w-24 rounded-full bg-primary/10 overflow-hidden flex items-center justify-center">
                                        {avatarPreview ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={avatarPreview}
                                                alt="预览"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : currentProfile.avatar_url ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={currentProfile.avatar_url}
                                                alt="当前头像"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-4xl">{genderEmoji}</span>
                                        )}
                                    </div>
                                </div>

                                {avatarError && (
                                    <p className="text-sm text-destructive text-center">{avatarError}</p>
                                )}

                                {/* File input */}
                                <div className="flex gap-2">
                                    <label className="flex-1">
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/gif,image/webp"
                                            onChange={handleAvatarSelect}
                                            className="hidden"
                                        />
                                        <Button
                                            variant="outline"
                                            className="w-full"
                                            asChild
                                        >
                                            <span>
                                                <Camera className="h-4 w-4 mr-2" />
                                                选择图片
                                            </span>
                                        </Button>
                                    </label>
                                    {currentProfile.avatar_url && (
                                        <Button
                                            variant="outline"
                                            onClick={handleAvatarReset}
                                            disabled={isLoading}
                                        >
                                            <RotateCcw className="h-4 w-4 mr-2" />
                                            恢复默认
                                        </Button>
                                    )}
                                </div>

                                {avatarFile && (
                                    <div className="flex gap-2">
                                        <Button
                                            variant="outline"
                                            onClick={() => {
                                                setAvatarFile(null);
                                                setAvatarPreview(null);
                                                setAvatarError("");
                                            }}
                                            className="flex-1"
                                            disabled={isLoading}
                                        >
                                            取消
                                        </Button>
                                        <Button
                                            onClick={handleAvatarUpload}
                                            disabled={isLoading}
                                            className="flex-1"
                                        >
                                            {isLoading ? "上传中..." : "上传"}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Password Section */}
                    <div className="rounded-xl border border-border p-4">
                        <button
                            onClick={() => setActiveSection(activeSection === "password" ? null : "password")}
                            className="flex w-full items-center justify-between"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                    <Lock className="h-5 w-5 text-primary" />
                                </div>
                                <div className="text-left">
                                    <p className="font-medium">修改密码</p>
                                    <p className="text-sm text-muted-foreground">
                                        定期修改密码更安全
                                    </p>
                                </div>
                            </div>
                            <span className="text-sm text-primary">修改</span>
                        </button>

                        {activeSection === "password" && (
                            <div className="mt-4 space-y-3">
                                {/* Current password */}
                                <div className="relative">
                                    <Input
                                        type={showCurrentPassword ? "text" : "password"}
                                        placeholder="当前密码"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        className="pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    >
                                        {showCurrentPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>

                                {/* New password */}
                                <div className="relative">
                                    <Input
                                        type={showNewPassword ? "text" : "password"}
                                        placeholder="新密码（至少8位，包含字母和数字）"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    >
                                        {showNewPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>

                                {/* Confirm password */}
                                <div className="relative">
                                    <Input
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="确认新密码"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className={cn(
                                            "pr-10",
                                            confirmPassword && newPassword !== confirmPassword && "border-destructive"
                                        )}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff className="h-4 w-4" />
                                        ) : (
                                            <Eye className="h-4 w-4" />
                                        )}
                                    </button>
                                </div>

                                {passwordError && (
                                    <p className="text-sm text-destructive">{passwordError}</p>
                                )}

                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={() => {
                                            setActiveSection(null);
                                            setCurrentPassword("");
                                            setNewPassword("");
                                            setConfirmPassword("");
                                            setPasswordError("");
                                        }}
                                        className="flex-1"
                                        disabled={isLoading}
                                    >
                                        取消
                                    </Button>
                                    <Button
                                        onClick={handlePasswordChange}
                                        disabled={isLoading || !currentPassword || !newPassword || !confirmPassword}
                                        className="flex-1"
                                    >
                                        {isLoading ? "保存中..." : "保存"}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
