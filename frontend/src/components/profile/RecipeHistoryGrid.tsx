"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface SavedRecipe {
    id: number;
    recipe_id: number;
    title: string;
    cover_url: string;
    generated_recipe: Record<string, unknown>;
    saved_at: string;
}

export function RecipeHistoryGrid() {
    const router = useRouter();
    const [recipes, setRecipes] = useState<SavedRecipe[]>([]);
    const [total, setTotal] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [visibleCards, setVisibleCards] = useState<Set<number>>(new Set());
    const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());

    // Fetch user's saved recipes (Requirement 6.4)
    const fetchRecipes = useCallback(async () => {
        const token = localStorage.getItem("token");
        if (!token) return;

        try {
            const response = await fetch("http://localhost:8000/users/me/recipes", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const result = await response.json();

            if (result.code === 0 && result.data) {
                setRecipes(result.data.recipes || []);
                setTotal(result.data.total || 0);
            } else {
                setError(result.msg || "获取食谱历史失败");
            }
        } catch {
            setError("网络错误");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchRecipes();
    }, [fetchRecipes]);

    // Blur reveal animation with Intersection Observer (Requirement 6.4)
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    const id = Number(entry.target.getAttribute("data-recipe-id"));
                    if (entry.isIntersecting) {
                        // Stagger the reveal animation
                        setTimeout(() => {
                            setVisibleCards((prev) => new Set([...prev, id]));
                        }, Math.random() * 200);
                    }
                });
            },
            {
                threshold: 0.1,
                rootMargin: "50px",
            }
        );

        cardRefs.current.forEach((element) => {
            observer.observe(element);
        });

        return () => observer.disconnect();
    }, [recipes]);

    const handleRecipeClick = useCallback(
        (recipeId: number) => {
            router.push(`/recipe/${recipeId}`);
        },
        [router]
    );

    if (isLoading) {
        return (
            <Card className="card-bilirecipe border-0 bg-card/90">
                <CardContent className="py-12 text-center">
                    <div className="animate-pulse text-4xl mb-4">📚</div>
                    <p className="text-muted-foreground">加载中...</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="card-bilirecipe border-0 bg-card/90">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-primary" />
                        <CardTitle className="text-lg">我的食谱</CardTitle>
                    </div>
                    <span className="text-sm text-muted-foreground">共 {total} 个</span>
                </div>
            </CardHeader>
            <CardContent>
                {error ? (
                    <div className="py-8 text-center">
                        <p className="text-destructive">{error}</p>
                    </div>
                ) : recipes.length === 0 ? (
                    <div className="py-12 text-center">
                        <div className="text-6xl mb-4">🍳</div>
                        <p className="text-muted-foreground">还没有保存的食谱</p>
                        <p className="text-sm text-muted-foreground mt-1">
                            浏览食谱并生成详细步骤后可以保存
                        </p>
                    </div>
                ) : (
                    /* Grid layout with blur reveal animation (Requirement 6.4) */
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                        {recipes.map((recipe) => {
                            const isVisible = visibleCards.has(recipe.id);
                            return (
                                <div
                                    key={recipe.id}
                                    ref={(el) => {
                                        if (el) cardRefs.current.set(recipe.id, el);
                                    }}
                                    data-recipe-id={recipe.id}
                                    onClick={() => handleRecipeClick(recipe.recipe_id)}
                                    className={cn(
                                        "group cursor-pointer overflow-hidden rounded-2xl bg-muted transition-all duration-500",
                                        isVisible
                                            ? "opacity-100 blur-0 scale-100"
                                            : "opacity-0 blur-[20px] scale-95"
                                    )}
                                >
                                    {/* Cover image */}
                                    <div className="relative aspect-square overflow-hidden">
                                        <img
                                            src={
                                                recipe.cover_url ||
                                                "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80"
                                            }
                                            alt={recipe.title}
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                                        />
                                        {/* Gradient overlay for text contrast */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                                        {/* Title overlay */}
                                        <div className="absolute bottom-0 left-0 right-0 p-3">
                                            <h3 className="text-sm font-semibold text-white line-clamp-2">
                                                {recipe.title}
                                            </h3>
                                            <p className="text-xs text-white/70 mt-1">
                                                {new Date(recipe.saved_at).toLocaleDateString("zh-CN")}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
