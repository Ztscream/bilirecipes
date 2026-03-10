"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { RecipeFilters } from "@/app/search/page";
import Link from "next/link";
import { fetchRecipes, type Recipe } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

interface ActiveFilter {
    key: keyof RecipeFilters;
    value: string;
}

interface SearchResultsProps {
    keyword: string;
    filters: RecipeFilters;
    activeFilters?: ActiveFilter[];
    onRemoveFilter?: (key: keyof RecipeFilters, value?: string) => void;
    onClearAllFilters?: () => void;
    reducedMotion?: boolean;
}

const ITEMS_PER_PAGE = 20;

// Search suggestions for empty state (Requirement 4.5)
const SEARCH_SUGGESTIONS = [
    "番茄炒蛋",
    "红烧肉",
    "清蒸鱼",
    "素食",
    "快手菜",
    "川菜",
];

export function SearchResults({
    keyword,
    filters,
    activeFilters = [],
    onRemoveFilter,
    onClearAllFilters,
    reducedMotion = false
}: SearchResultsProps) {
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());
    const animationIndexRef = useRef(0);

    const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

    // Filter and search recipes from API
    const searchRecipes = useCallback(async (page: number) => {
        setIsLoading(true);
        setHasSearched(true);
        // Reset animation index for new search
        animationIndexRef.current = 0;
        // Clear animated flags
        cardRefs.current.forEach((card) => {
            delete card.dataset.animated;
        });

        try {
            const response = await fetchRecipes({
                keyword: keyword || undefined,
                time: filters.time.length ? filters.time.join(",") : undefined,
                difficulty: filters.difficulty.length ? filters.difficulty.join(",") : undefined,
                cuisine: filters.cuisine.length ? filters.cuisine.join(",") : undefined,
                other: filters.other.length ? filters.other.join(",") : undefined,
                page,
                limit: ITEMS_PER_PAGE,
            });
            setRecipes(response.recipes);
            setTotalCount(response.total);
        } catch (error) {
            console.error("Failed to fetch recipes:", error);
            setRecipes([]);
            setTotalCount(0);
        } finally {
            setIsLoading(false);
        }
    }, [keyword, filters]);

    // Reset to page 1 when keyword or filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [keyword, filters]);

    // Search when page, keyword or filters change
    useEffect(() => {
        searchRecipes(currentPage);
    }, [searchRecipes, currentPage]);

    // Handle page change
    const handlePageChange = (page: number) => {
        if (page < 1 || page > totalPages || page === currentPage) return;
        setCurrentPage(page);
        // Scroll to top of results
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Animate cards with blur reveal and stagger (Requirement 13.2: 0.1s stagger)
    const animateCard = useCallback(
        (card: HTMLDivElement, index: number) => {
            if (reducedMotion) {
                gsap.set(card, { opacity: 1, scale: 1, filter: "blur(0px)" });
                return;
            }

            // Initial state: blur 20px, scale 0.95 (Requirement 3.3)
            gsap.set(card, { opacity: 0, scale: 0.95, filter: "blur(20px)" });

            ScrollTrigger.create({
                trigger: card,
                start: "top 90%",
                once: true,
                onEnter: () => {
                    // Staggered animation with 0.1s delay per card (Requirement 13.2)
                    gsap.to(card, {
                        opacity: 1,
                        scale: 1,
                        filter: "blur(0px)",
                        duration: 0.5,
                        delay: index * 0.1,
                        ease: "power2.out",
                    });
                },
            });
        },
        [reducedMotion]
    );

    // Animate cards when recipes change
    useEffect(() => {
        let index = 0;
        cardRefs.current.forEach((card) => {
            if (!card.dataset.animated) {
                card.dataset.animated = "true";
                animateCard(card, index);
                index++;
            }
        });
    }, [recipes, animateCard]);

    const setCardRef = useCallback((id: number, el: HTMLDivElement | null) => {
        if (el) {
            cardRefs.current.set(id, el);
        } else {
            cardRefs.current.delete(id);
        }
    }, []);

    // Active filter tags component (Requirement 4.3: display active filter tags)
    const ActiveFilterTags = () => {
        if (activeFilters.length === 0) return null;

        return (
            <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">筛选条件:</span>
                {activeFilters.map(({ key, value }) => (
                    <button
                        key={`${key}-${value}`}
                        onClick={() => onRemoveFilter?.(key, value)}
                        className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-sm text-primary hover:bg-primary/20 transition-colors"
                        aria-label={`移除筛选: ${value}`}
                    >
                        {value}
                        <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                ))}
                <button
                    onClick={onClearAllFilters}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                    清除全部
                </button>
            </div>
        );
    };

    // Loading state
    if (isLoading) {
        return (
            <div className="space-y-4">
                <ActiveFilterTags />
                <div className="flex items-center justify-center py-20">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                        <span>搜索中...</span>
                    </div>
                </div>
            </div>
        );
    }

    // Empty state with suggestions (Requirement 4.5)
    if (hasSearched && recipes.length === 0) {
        return (
            <div className="space-y-4">
                <ActiveFilterTags />
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="mb-4 text-6xl">🍳</div>
                    <h3 className="mb-2 text-xl font-bold text-foreground">
                        没有找到相关食谱
                    </h3>
                    <p className="mb-6 text-muted-foreground">
                        {keyword || activeFilters.length > 0
                            ? "试试其他关键词或筛选条件"
                            : "输入关键词开始搜索"}
                    </p>

                    {/* Search suggestions (Requirement 4.5) */}
                    <div className="flex flex-wrap justify-center gap-2">
                        <span className="text-sm text-muted-foreground">热门搜索:</span>
                        {SEARCH_SUGGESTIONS.map((suggestion) => (
                            <Link
                                key={suggestion}
                                href={`/search?keyword=${encodeURIComponent(suggestion)}`}
                                className="rounded-full bg-secondary px-3 py-1 text-sm text-foreground hover:bg-secondary/80 transition-colors"
                            >
                                {suggestion}
                            </Link>
                        ))}
                    </div>

                    {/* Additional suggestions based on current filters */}
                    {activeFilters.length > 0 && (
                        <div className="mt-6">
                            <button
                                onClick={onClearAllFilters}
                                className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
                            >
                                清除所有筛选条件
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Results list
    return (
        <div className="space-y-4">
            {/* Active filter tags display (Requirement 4.3) */}
            <ActiveFilterTags />

            {/* Results count */}
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                    找到 {totalCount} 个食谱
                    {totalPages > 1 && ` · 第 ${currentPage}/${totalPages} 页`}
                </p>
            </div>

            {/* Recipe cards with blur reveal animation (Requirement 13.2) */}
            <div className="grid gap-4 sm:grid-cols-2">
                {recipes.map((recipe) => (
                    <div
                        key={recipe.id}
                        ref={(el) => setCardRef(recipe.id, el)}
                        style={{ opacity: reducedMotion ? 1 : 0 }}
                    >
                        <RecipeCard recipe={recipe} />
                    </div>
                ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                />
            )}
        </div>
    );
}

interface PaginationProps {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
    // Generate page numbers to display
    const getPageNumbers = () => {
        const pages: (number | 'ellipsis')[] = [];
        const showEllipsisThreshold = 7;

        if (totalPages <= showEllipsisThreshold) {
            // Show all pages if total is small
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            // Always show first page
            pages.push(1);

            if (currentPage > 3) {
                pages.push('ellipsis');
            }

            // Show pages around current
            const start = Math.max(2, currentPage - 1);
            const end = Math.min(totalPages - 1, currentPage + 1);

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }

            if (currentPage < totalPages - 2) {
                pages.push('ellipsis');
            }

            // Always show last page
            pages.push(totalPages);
        }

        return pages;
    };

    const pageNumbers = getPageNumbers();

    return (
        <nav className="flex items-center justify-center gap-1 pt-6" aria-label="分页导航">
            {/* Previous button */}
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-foreground transition-all hover:bg-secondary/80 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-secondary"
                aria-label="上一页"
            >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
            </button>

            {/* Page numbers */}
            <div className="flex items-center gap-1">
                {pageNumbers.map((page, index) => (
                    page === 'ellipsis' ? (
                        <span
                            key={`ellipsis-${index}`}
                            className="flex h-10 w-10 items-center justify-center text-muted-foreground"
                        >
                            ···
                        </span>
                    ) : (
                        <button
                            key={page}
                            onClick={() => onPageChange(page)}
                            className={`flex h-10 min-w-10 items-center justify-center rounded-xl px-3 text-sm font-medium transition-all ${currentPage === page
                                ? 'bg-primary text-primary-foreground shadow-md'
                                : 'bg-secondary text-foreground hover:bg-secondary/80'
                                }`}
                            aria-label={`第 ${page} 页`}
                            aria-current={currentPage === page ? 'page' : undefined}
                        >
                            {page}
                        </button>
                    )
                ))}
            </div>

            {/* Next button */}
            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-foreground transition-all hover:bg-secondary/80 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-secondary"
                aria-label="下一页"
            >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
            </button>
        </nav>
    );
}

interface RecipeCardProps {
    recipe: Recipe;
}

function RecipeCard({ recipe }: RecipeCardProps) {
    const router = useRouter();
    // Convert duration from seconds to minutes
    const durationMinutes = Math.ceil(recipe.duration / 60);

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        if (!isAuthenticated()) {
            router.push("/login");
            return;
        }
        router.push(`/recipe/${recipe.id}`);
    };

    return (
        <Link href={`/recipe/${recipe.id}`} onClick={handleClick}>
            <article className="card-bilirecipe group relative h-48 cursor-pointer overflow-hidden bg-card">
                {/* Image */}
                <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                    style={{ backgroundImage: `url('${recipe.cover_url}')` }}
                />

                {/* Gradient overlay for text contrast (Requirement 14.3) */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-80 transition-opacity group-hover:opacity-90" />

                {/* Content */}
                <div className="absolute inset-x-0 bottom-0 p-4">
                    {/* Tags */}
                    <div className="mb-2 flex flex-wrap gap-1">
                        {recipe.preview_tags.slice(0, 3).map((tag) => (
                            <span
                                key={tag}
                                className="rounded-full bg-white/20 px-2 py-0.5 text-xs text-white backdrop-blur-sm"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-white">{recipe.title}</h3>

                    {/* Duration */}
                    <p className="mt-1 text-sm text-white/70">{durationMinutes} 分钟</p>
                </div>
            </article>
        </Link>
    );
}
