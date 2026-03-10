"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import {
    Clock,
    ArrowLeft,
    RefreshCw,
    LogIn,
    ChefHat,
    Sparkles,
    Play,
    Flame,
    ShoppingBasket,
    HelpCircle,
    Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    fetchRecipeById,
    generateRecipeSteps,
    type GeneratedRecipe,
} from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";

interface Recipe {
    id: number;
    bvid: string;
    title: string;
    cover_url: string;
    duration: number;
    preview_tags: string[];
    added_at: string;
}

// Local storage key for caching generated recipes
const CACHE_KEY_PREFIX = "recipe_generated_";

export default function RecipeDetailPage() {
    const params = useParams();
    const router = useRouter();
    const recipeId = Number(params.id);

    // Check authentication on mount
    useEffect(() => {
        if (!isAuthenticated()) {
            router.replace("/login");
        }
    }, [router]);

    // State
    const [recipe, setRecipe] = useState<Recipe | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [generatedRecipe, setGeneratedRecipe] =
        useState<GeneratedRecipe | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generateError, setGenerateError] = useState<string | null>(null);
    const [checkedIngredients, setCheckedIngredients] = useState<Set<string>>(
        new Set()
    );
    const rightColumnRef = useRef<HTMLDivElement>(null);

    // Handle wheel event to scroll right column from anywhere
    useEffect(() => {
        const handleWheel = (e: WheelEvent) => {
            if (rightColumnRef.current) {
                // Prevent default page scroll
                e.preventDefault();
                // Scroll the right column
                rightColumnRef.current.scrollTop += e.deltaY;
            }
        };

        // Add wheel listener to the whole document
        document.addEventListener("wheel", handleWheel, { passive: false });
        return () => {
            document.removeEventListener("wheel", handleWheel);
        };
    }, []);

    // Load cached generated recipe from localStorage
    useEffect(() => {
        if (recipeId) {
            const cached = localStorage.getItem(`${CACHE_KEY_PREFIX}${recipeId}`);
            if (cached) {
                try {
                    const parsed = JSON.parse(cached);
                    setGeneratedRecipe(parsed);
                } catch {
                    // Invalid cache, ignore
                }
            }
        }
    }, [recipeId]);

    // Fetch recipe data
    useEffect(() => {
        const loadRecipe = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const data = await fetchRecipeById(recipeId);
                if (data) {
                    setRecipe(data);
                } else {
                    setError("食谱不存在");
                }
            } catch {
                setError("加载失败，请稍后重试");
            } finally {
                setIsLoading(false);
            }
        };
        if (recipeId) loadRecipe();
    }, [recipeId]);

    // Generate recipe steps
    const handleGenerate = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setGenerateError("请先登录后再生成食谱步骤");
            return;
        }
        setIsGenerating(true);
        setGenerateError(null);
        try {
            const result = await generateRecipeSteps(recipeId, token);
            setGeneratedRecipe(result);
            // Cache the result
            localStorage.setItem(
                `${CACHE_KEY_PREFIX}${recipeId}`,
                JSON.stringify(result)
            );
        } catch (err) {
            const error = err as { code?: string; message?: string };
            if (error.code === "UNAUTHORIZED" || error.code === "TOKEN_EXPIRED") {
                setGenerateError("登录已过期，请重新登录");
                localStorage.removeItem("token");
            } else {
                setGenerateError(error.message || "生成失败，请稍后重试");
            }
        } finally {
            setIsGenerating(false);
        }
    };

    const handleRetry = () => {
        setGenerateError(null);
        handleGenerate();
    };

    // Toggle ingredient check
    const toggleIngredient = (name: string) => {
        setCheckedIngredients((prev) => {
            const next = new Set(prev);
            if (next.has(name)) {
                next.delete(name);
            } else {
                next.add(name);
            }
            return next;
        });
    };

    // Loading state
    if (isLoading) {
        return (
            <main className="min-h-screen bg-background flex items-center justify-center">
                <div className="flex items-center gap-3 text-muted-foreground">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <span className="text-lg">加载中...</span>
                </div>
            </main>
        );
    }

    // Error state
    if (error || !recipe) {
        return (
            <main className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
                <div className="text-6xl">🍳</div>
                <h1 className="text-xl font-bold text-foreground">
                    {error || "食谱不存在"}
                </h1>
                <Button
                    onClick={() => router.back()}
                    variant="outline"
                    className="rounded-xl"
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    返回
                </Button>
            </main>
        );
    }

    const bilibiliUrl = `https://www.bilibili.com/video/${recipe.bvid}`;
    const duration = Math.ceil(recipe.duration / 60);

    return (
        <main className="h-screen bg-background overflow-hidden">
            {/* Back button */}
            <button
                onClick={() => router.back()}
                className="fixed left-4 top-4 z-50 flex items-center gap-1 text-primary font-medium hover:text-primary/80 transition-colors bg-card/80 backdrop-blur-sm px-3 py-2 rounded-full shadow-sm border border-border"
                aria-label="返回"
            >
                <ArrowLeft className="h-5 w-5" />
                <span>返回</span>
            </button>

            {/* Main content - Two column layout */}
            <div className="flex flex-col lg:flex-row h-screen">
                {/* Left Column - Fixed, shows both images in viewport */}
                <div className="w-full lg:w-[55%] bg-card p-4 lg:p-5 pt-14 lg:pt-14 flex flex-col lg:h-screen lg:overflow-hidden gap-3">
                    {/* Cover Image - fit in half of available space */}
                    <div className="relative overflow-hidden rounded-2xl shadow-lg flex-1 min-h-0">
                        <img
                            src={recipe.cover_url}
                            alt={recipe.title}
                            className="w-full h-full object-cover"
                        />
                    </div>

                    {/* Video Container - fit in half of available space */}
                    <div
                        className="relative overflow-hidden rounded-2xl bg-secondary flex-1 min-h-0"
                        style={{
                            boxShadow: "inset 0 2px 12px rgba(0,0,0,0.3)",
                        }}
                    >
                        <a
                            href={bilibiliUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block w-full h-full relative group"
                        >
                            <img
                                src={recipe.cover_url}
                                alt="视频预览"
                                className="w-full h-full object-cover brightness-75"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
                                <div className="w-14 h-14 lg:w-16 lg:h-16 rounded-full bg-white/95 flex items-center justify-center shadow-xl group-hover:scale-105 transition-transform">
                                    <Play
                                        className="h-5 w-5 lg:h-6 lg:w-6 text-primary ml-0.5"
                                        fill="currentColor"
                                    />
                                </div>
                            </div>
                            <div className="absolute bottom-3 left-3 text-white text-xs font-medium bg-black/60 px-2.5 py-1 rounded-full backdrop-blur-sm">
                                在 Bilibili 观看完整视频
                            </div>
                        </a>
                    </div>
                </div>

                {/* Right Column - Scrollable */}
                <div
                    ref={rightColumnRef}
                    className="w-full lg:w-[45%] bg-background p-4 lg:p-5 pt-4 lg:pt-14 space-y-3 overflow-y-auto h-[50vh] lg:h-screen pb-8 scrollbar-hide"
                >
                    {/* Title */}
                    <div className="pt-1 lg:pt-2">
                        <h1 className="text-xl lg:text-3xl font-bold text-foreground leading-tight">
                            {recipe.title}
                        </h1>
                    </div>

                    {/* Summary Card */}
                    <SummaryCard
                        duration={duration}
                        generatedRecipe={generatedRecipe}
                    />

                    {/* Tags Card */}
                    <div className="bg-card rounded-2xl p-4 border border-border">
                        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                            标签
                        </h2>
                        <div className="flex flex-wrap gap-1.5">
                            {recipe.preview_tags.map((tag) => (
                                <span
                                    key={tag}
                                    className="inline-flex items-center px-2.5 py-1 rounded-full bg-secondary text-foreground text-xs font-medium"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Ingredients Card */}
                    <IngredientsCard
                        generatedRecipe={generatedRecipe}
                        checkedIngredients={checkedIngredients}
                        onToggle={toggleIngredient}
                    />

                    {/* Generate Button */}
                    {!generatedRecipe && !isGenerating && !generateError && (
                        <div className="pt-2">
                            <button
                                onClick={handleGenerate}
                                className="
                  w-full py-3.5 px-6 rounded-xl
                  bg-gradient-warm hover:opacity-90
                  text-white font-bold text-base
                  flex items-center justify-center gap-2
                  transition-all active:scale-[0.98]
                  shadow-lg glow-primary
                "
                            >
                                <Sparkles className="h-5 w-5" />
                                生成详细步骤
                            </button>
                            <p className="text-center text-xs text-muted-foreground mt-2">
                                AI 将分析视频内容，生成食材清单和烹饪步骤
                            </p>
                        </div>
                    )}

                    {/* Loading State */}
                    {isGenerating && <LoadingCard />}

                    {/* Error State */}
                    {generateError && (
                        <ErrorCard
                            message={generateError}
                            onRetry={handleRetry}
                            isAuthError={generateError.includes("登录")}
                            onLogin={() => router.push("/login")}
                        />
                    )}

                    {/* Generated Content */}
                    {generatedRecipe && (
                        <GeneratedContent generatedRecipe={generatedRecipe} />
                    )}
                </div>
            </div>
        </main>
    );
}


// Summary Card Component
interface SummaryCardProps {
    duration: number;
    generatedRecipe: GeneratedRecipe | null;
}

function SummaryCard({ duration, generatedRecipe }: SummaryCardProps) {
    // Get calories from nutrition (try different possible keys)
    const getCalories = () => {
        if (!generatedRecipe?.nutrition) return null;
        return (
            generatedRecipe.nutrition["热量"] ||
            generatedRecipe.nutrition["卡路里"] ||
            generatedRecipe.nutrition["calories"] ||
            null
        );
    };

    const calories = getCalories();

    return (
        <div className="bg-card rounded-2xl p-4 border border-border">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                摘要
            </h2>
            <div className="grid grid-cols-3 gap-2">
                {/* 制作时间 */}
                <div className="text-center">
                    <div className="w-11 h-11 mx-auto mb-1.5 rounded-xl bg-primary/15 flex items-center justify-center">
                        <Clock className="h-5 w-5 text-primary" />
                    </div>
                    <div className="text-lg font-bold text-foreground">{duration}</div>
                    <div className="text-[10px] text-muted-foreground">分钟</div>
                </div>

                {/* 难度 */}
                <div className="text-center">
                    <div className="w-11 h-11 mx-auto mb-1.5 rounded-xl bg-[#F59E0B]/15 flex items-center justify-center">
                        <ChefHat className="h-5 w-5 text-[#F59E0B]" />
                    </div>
                    <div className="text-lg font-bold text-[#F59E0B]">
                        {duration <= 15 ? "简单" : duration <= 30 ? "中等" : "复杂"}
                    </div>
                    <div className="text-[10px] text-muted-foreground">难度</div>
                </div>

                {/* 卡路里 */}
                <div className="text-center">
                    <div className="w-11 h-11 mx-auto mb-1.5 rounded-xl bg-[#EF4444]/15 flex items-center justify-center">
                        <Flame className="h-5 w-5 text-[#EF4444]" />
                    </div>
                    {calories ? (
                        <div className="text-lg font-bold text-[#EF4444]">{calories}</div>
                    ) : (
                        <div className="text-xs font-medium text-muted-foreground">
                            待分析
                        </div>
                    )}
                    <div className="text-[10px] text-muted-foreground">热量</div>
                </div>
            </div>
        </div>
    );
}

// Ingredients Card Component
interface IngredientsCardProps {
    generatedRecipe: GeneratedRecipe | null;
    checkedIngredients: Set<string>;
    onToggle: (name: string) => void;
}

function IngredientsCard({
    generatedRecipe,
    checkedIngredients,
    onToggle,
}: IngredientsCardProps) {
    const ingredients = generatedRecipe?.ingredients || [];
    const hasIngredients = ingredients.length > 0;

    return (
        <div className="bg-card rounded-2xl p-4 border border-border">
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                食材清单
                {hasIngredients && (
                    <span className="ml-2 text-primary">
                        ({checkedIngredients.size}/{ingredients.length})
                    </span>
                )}
            </h2>

            {hasIngredients ? (
                <div className="grid grid-cols-2 gap-2">
                    {ingredients.map((item) => {
                        const isChecked = checkedIngredients.has(item.name);
                        return (
                            <button
                                key={item.name}
                                onClick={() => onToggle(item.name)}
                                className={`
                  flex items-center gap-2 p-2.5 rounded-xl border transition-all text-left
                  active:scale-[0.98]
                  ${isChecked
                                        ? "border-primary/50 bg-primary/10"
                                        : "border-border bg-secondary hover:border-primary/30"
                                    }
                `}
                            >
                                <div
                                    className={`
                  w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0
                  ${isChecked ? "bg-primary" : "border-2 border-muted-foreground/30"}
                `}
                                >
                                    {isChecked && <Check className="h-3 w-3 text-white" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div
                                        className={`text-sm font-medium truncate ${isChecked ? "text-primary" : "text-foreground"}`}
                                    >
                                        {item.name}
                                    </div>
                                    <div
                                        className={`text-xs ${isChecked ? "text-primary/70" : "text-muted-foreground"}`}
                                    >
                                        {item.amount}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            ) : (
                <div className="flex flex-col items-center py-5 text-center">
                    <div className="w-12 h-12 mb-2 rounded-xl bg-secondary flex items-center justify-center">
                        <ShoppingBasket className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div className="flex items-center gap-1 text-muted-foreground">
                        <HelpCircle className="h-3.5 w-3.5" />
                        <span className="text-sm font-medium">待分析</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground/70 mt-1">
                        点击&ldquo;生成详细步骤&rdquo;获取食材清单
                    </p>
                </div>
            )}
        </div>
    );
}

// Loading Card Component
function LoadingCard() {
    return (
        <div className="bg-card rounded-2xl p-6 border border-border text-center">
            <div className="mb-3 flex justify-center">
                <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse" />
                    <div className="absolute inset-2 flex items-center justify-center rounded-full bg-primary/10">
                        <ChefHat className="h-8 w-8 text-primary animate-bounce" />
                    </div>
                </div>
            </div>
            <h3 className="text-base font-bold text-foreground mb-1">
                正在生成专属食谱...
            </h3>
            <p className="text-sm text-muted-foreground">
                AI 正在分析视频内容
            </p>
            <div className="mt-3 flex justify-center gap-1">
                <span
                    className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: "0ms" }}
                />
                <span
                    className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: "150ms" }}
                />
                <span
                    className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce"
                    style={{ animationDelay: "300ms" }}
                />
            </div>
        </div>
    );
}

// Error Card Component
interface ErrorCardProps {
    message: string;
    onRetry: () => void;
    isAuthError?: boolean;
    onLogin?: () => void;
}

function ErrorCard({ message, onRetry, isAuthError, onLogin }: ErrorCardProps) {
    return (
        <div className="bg-card rounded-2xl p-5 border border-border text-center">
            <div className="mb-3 text-4xl">{isAuthError ? "🔐" : "😔"}</div>
            <h3 className="text-base font-bold text-destructive mb-1">{message}</h3>
            <p className="text-sm text-muted-foreground mb-4">
                {isAuthError
                    ? "登录后即可生成专属食谱步骤"
                    : "请检查网络连接后重试"}
            </p>
            {isAuthError ? (
                <button
                    onClick={onLogin}
                    className="
            w-full py-3 px-6 rounded-xl
            bg-primary hover:bg-primary/90
            text-primary-foreground font-bold text-sm
            flex items-center justify-center gap-2
            transition-all active:scale-[0.98]
          "
                >
                    <LogIn className="h-4 w-4" />
                    去登录
                </button>
            ) : (
                <button
                    onClick={onRetry}
                    className="
            w-full py-3 px-6 rounded-xl
            bg-secondary hover:bg-secondary/80
            text-foreground font-bold text-sm
            flex items-center justify-center gap-2
            transition-all active:scale-[0.98]
          "
                >
                    <RefreshCw className="h-4 w-4" />
                    重试
                </button>
            )}
        </div>
    );
}

// Generated Content Component
interface GeneratedContentProps {
    generatedRecipe: GeneratedRecipe;
}

function GeneratedContent({ generatedRecipe }: GeneratedContentProps) {
    // Filter out calories from nutrition display (already shown in summary)
    const nutritionEntries = Object.entries(generatedRecipe.nutrition || {}).filter(
        ([key]) => !["热量", "卡路里", "calories"].includes(key)
    );

    return (
        <div className="space-y-4">
            {/* Nutrition Card */}
            {nutritionEntries.length > 0 && (
                <div className="bg-card rounded-2xl p-4 border border-border">
                    <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                        营养信息
                    </h2>
                    <div className="grid grid-cols-2 gap-2">
                        {nutritionEntries.map(([key, value]) => (
                            <div
                                key={key}
                                className="flex items-center justify-between p-2.5 rounded-xl bg-secondary"
                            >
                                <span className="text-muted-foreground text-xs">{key}</span>
                                <span className="font-semibold text-foreground text-sm">
                                    {value}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Steps Card */}
            <div className="bg-card rounded-2xl p-4 border border-border">
                <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                    烹饪步骤
                </h2>
                <div className="space-y-3">
                    {generatedRecipe.steps.map((step) => (
                        <div
                            key={step.step_number}
                            className="flex gap-3 p-3 rounded-xl bg-secondary"
                        >
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-warm text-white font-bold flex items-center justify-center text-sm">
                                {step.step_number}
                            </div>
                            <div className="flex-1 pt-0.5">
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                                    <Clock className="h-3 w-3" />
                                    <span>{step.time_range}</span>
                                </div>
                                <p className="text-sm text-foreground leading-relaxed">
                                    {step.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Tips Card */}
            {generatedRecipe.tips && generatedRecipe.tips.length > 0 && (
                <div className="bg-card rounded-2xl p-4 border border-border">
                    <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                        💡 小贴士
                    </h2>
                    <ul className="space-y-1.5">
                        {generatedRecipe.tips.map((tip, index) => (
                            <li
                                key={index}
                                className="text-muted-foreground leading-relaxed text-xs"
                            >
                                • {tip}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
