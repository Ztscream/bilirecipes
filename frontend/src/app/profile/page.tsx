"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    User,
    Heart,
    AlertTriangle,
    LogOut,
    ChevronRight,
    ArrowLeft,
} from "lucide-react";
import {
    PreferenceModal,
    RestrictionModal,
    RecipeHistoryGrid,
    LogoutDialog,
    PersonalInfoModal,
} from "@/components/profile";

interface UserProfile {
    id: number;
    account: string;
    nickname: string;
    gender: string;
    avatar_url?: string;
    taste_style: string[];
    restrictions: string[];
}

export default function ProfilePage() {
    const router = useRouter();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // Modal states
    const [showPreferenceModal, setShowPreferenceModal] = useState(false);
    const [showRestrictionModal, setShowRestrictionModal] = useState(false);
    const [showLogoutDialog, setShowLogoutDialog] = useState(false);
    const [showPersonalInfoModal, setShowPersonalInfoModal] = useState(false);

    // Fetch user profile
    const fetchProfile = useCallback(async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
            return;
        }

        try {
            const response = await fetch("http://localhost:8000/users/me", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (result.code === 0 && result.data) {
                setProfile(result.data);
            } else {
                setError(result.msg || "获取用户信息失败");
                if (response.status === 401) {
                    localStorage.removeItem("token");
                    router.push("/login");
                }
            }
        } catch {
            setError("网络错误，请检查网络连接");
        } finally {
            setIsLoading(false);
        }
    }, [router]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    // Handle preference update
    const handlePreferenceUpdate = useCallback(
        (newTasteStyle: string[]) => {
            if (profile) {
                setProfile({ ...profile, taste_style: newTasteStyle });
            }
        },
        [profile]
    );

    // Handle restriction update
    const handleRestrictionUpdate = useCallback(
        (newRestrictions: string[]) => {
            if (profile) {
                setProfile({ ...profile, restrictions: newRestrictions });
            }
        },
        [profile]
    );

    // Handle personal info update (phone, avatar, etc.)
    const handlePersonalInfoUpdate = useCallback(
        (updates: Partial<UserProfile>) => {
            if (profile) {
                setProfile({ ...profile, ...updates });
            }
        },
        [profile]
    );

    // Handle logout
    const handleLogout = useCallback(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user_id");
        localStorage.removeItem("nickname");
        router.push("/login");
    }, [router]);

    if (isLoading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background">
                <div className="text-center">
                    <div className="mb-4 text-6xl animate-bounce">👨‍🍳</div>
                    <p className="text-muted-foreground">加载中...</p>
                </div>
            </div>
        );
    }

    if (error && !profile) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background">
                <Card className="w-full max-w-md card-bilirecipe">
                    <CardContent className="pt-6 text-center">
                        <div className="mb-4 text-6xl">😢</div>
                        <p className="text-destructive">{error}</p>
                        <Button onClick={() => router.push("/login")} className="mt-4">
                            返回登录
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            {/* Back button - fixed position like search page */}
            <button
                onClick={() => router.push("/")}
                className="fixed left-4 top-4 z-[60] flex items-center gap-1 text-primary font-medium hover:text-primary/80 transition-colors bg-card/80 backdrop-blur-sm px-3 py-2 rounded-full shadow-sm border border-border"
                aria-label="返回首页"
            >
                <ArrowLeft className="h-5 w-5" />
                <span>返回</span>
            </button>

            {/* Header */}
            <div className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-lg">
                <div className="mx-auto flex max-w-2xl items-center justify-center px-6 py-4">
                    <h1 className="text-xl font-bold">个人中心</h1>
                </div>
            </div>

            <div className="mx-auto max-w-2xl px-6 py-6 space-y-6">
                {/* User Info Card - Requirement 6.1 */}
                <Card className="card-bilirecipe border-0 bg-card/90">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-4">
                            {/* Avatar - Requirements 1.2, 4.3 */}
                            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-4xl overflow-hidden">
                                {profile?.avatar_url ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={profile.avatar_url}
                                        alt="头像"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    profile?.gender === "male" ? "👨" : "👩"
                                )}
                            </div>
                            {/* User Info */}
                            <div className="flex-1">
                                <h2 className="text-xl font-bold">{profile?.nickname}</h2>
                                <p className="text-muted-foreground">{profile?.account}</p>
                                <div className="mt-1 flex items-center gap-2">
                                    <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                                        {profile?.gender === "male" ? "男" : "女"}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Settings List - Requirement 6.1 */}
                <Card className="card-bilirecipe border-0 bg-card/90">
                    <CardHeader>
                        <CardTitle className="text-lg">设置</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-1 p-0">
                        {/* Personal Information Settings - Requirements 2.1, 2.2 */}
                        <button
                            onClick={() => setShowPersonalInfoModal(true)}
                            className="flex w-full items-center justify-between px-6 py-4 hover:bg-muted/50 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                    <User className="h-5 w-5 text-primary" />
                                </div>
                                <div className="text-left">
                                    <p className="font-medium">个人信息</p>
                                    <p className="text-sm text-muted-foreground">
                                        修改手机号、头像、密码
                                    </p>
                                </div>
                            </div>
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        </button>

                        {/* Preference Settings - Requirement 6.2 */}
                        <button
                            onClick={() => setShowPreferenceModal(true)}
                            className="flex w-full items-center justify-between px-6 py-4 hover:bg-muted/50 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                                    <Heart className="h-5 w-5 text-primary" />
                                </div>
                                <div className="text-left">
                                    <p className="font-medium">口味偏好</p>
                                    <p className="text-sm text-muted-foreground">
                                        {profile?.taste_style?.length
                                            ? `已选择 ${profile.taste_style.length} 种口味`
                                            : "未设置"}
                                    </p>
                                </div>
                            </div>
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        </button>

                        {/* Restriction Settings - Requirement 6.3 */}
                        <button
                            onClick={() => setShowRestrictionModal(true)}
                            className="flex w-full items-center justify-between px-6 py-4 hover:bg-muted/50 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
                                    <AlertTriangle className="h-5 w-5 text-destructive" />
                                </div>
                                <div className="text-left">
                                    <p className="font-medium">忌口设置</p>
                                    <p className="text-sm text-muted-foreground">
                                        {profile?.restrictions?.length
                                            ? `已设置 ${profile.restrictions.length} 项忌口`
                                            : "未设置"}
                                    </p>
                                </div>
                            </div>
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        </button>

                        {/* Logout - Requirement 6.5 */}
                        <button
                            onClick={() => setShowLogoutDialog(true)}
                            className="flex w-full items-center justify-between px-6 py-4 hover:bg-muted/50 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                                    <LogOut className="h-5 w-5 text-muted-foreground" />
                                </div>
                                <div className="text-left">
                                    <p className="font-medium">退出登录</p>
                                    <p className="text-sm text-muted-foreground">退出当前账户</p>
                                </div>
                            </div>
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        </button>
                    </CardContent>
                </Card>

                {/* Recipe History Grid - Requirement 6.4 */}
                <div id="recipe-history">
                    <RecipeHistoryGrid />
                </div>
            </div>

            {/* Modals */}
            <PreferenceModal
                open={showPreferenceModal}
                onOpenChange={setShowPreferenceModal}
                currentPreferences={profile?.taste_style || []}
                onUpdate={handlePreferenceUpdate}
            />

            <RestrictionModal
                open={showRestrictionModal}
                onOpenChange={setShowRestrictionModal}
                currentRestrictions={profile?.restrictions || []}
                onUpdate={handleRestrictionUpdate}
            />

            <LogoutDialog
                open={showLogoutDialog}
                onOpenChange={setShowLogoutDialog}
                onConfirm={handleLogout}
            />

            {profile && (
                <PersonalInfoModal
                    open={showPersonalInfoModal}
                    onOpenChange={setShowPersonalInfoModal}
                    currentProfile={profile}
                    onUpdate={handlePersonalInfoUpdate}
                />
            )}
        </div>
    );
}
