"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LogOut, X } from "lucide-react";

interface LogoutDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
}

/**
 * Logout confirmation dialog
 * Requirement 6.5: Display confirmation dialog before logout
 * Requirement 6.6: Clear session data and redirect to login page
 */
export function LogoutDialog({
    open,
    onOpenChange,
    onConfirm,
}: LogoutDialogProps) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                onClick={() => onOpenChange(false)}
            />

            {/* Dialog */}
            <Card className="relative z-10 w-full max-w-sm mx-4 card-bilirecipe border-0 bg-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-lg">确认退出</CardTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onOpenChange(false)}
                    >
                        <X className="h-5 w-5" />
                    </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-col items-center py-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                            <LogOut className="h-8 w-8 text-muted-foreground" />
                        </div>
                        <p className="text-center text-muted-foreground">
                            确定要退出当前账户吗？
                        </p>
                        <p className="text-center text-sm text-muted-foreground mt-1">
                            退出后需要重新登录才能使用
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="flex-1"
                        >
                            取消
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={onConfirm}
                            className="flex-1"
                        >
                            确认退出
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
