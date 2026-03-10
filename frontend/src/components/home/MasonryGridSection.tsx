"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { fetchRecipes, type Recipe } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

interface MasonryGridSectionProps {
    reducedMotion?: boolean;
}

export function MasonryGridSection({ reducedMotion = false }: MasonryGridSectionProps) {
    const sectionRef = useRef<HTMLElement>(null);
    const gridRef = useRef<HTMLDivElement>(null);
    const loadMoreRef = useRef<HTMLDivElement>(null);
    const [recipes, setRecipes] = useState<Recipe[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(1);
    const [initialLoaded, setInitialLoaded] = useState(false);
    const cardRefs = useRef<Map<number, HTMLDivElement>>(new Map());

    // Load initial recipes
    useEffect(() => {
        if (initialLoaded) return;

        const loadInitial = async () => {
            setIsLoading(true);
            try {
                const response = await fetchRecipes({ page: 1, limit: 8 });
                setRecipes(response.recipes);
                setHasMore(response.has_more);
                setInitialLoaded(true);
            } catch (error) {
                console.error("Failed to load recipes:", error);
            } finally {
                setIsLoading(false);
            }
        };

        loadInitial();
    }, [initialLoaded]);

    // Animate cards on entry (Requirement 13.2, 13.4)
    const animateCard = useCallback((card: HTMLDivElement) => {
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
                // Animate to blur 0px, scale 1 with stagger (Requirement 13.2)
                gsap.to(card, {
                    opacity: 1,
                    scale: 1,
                    filter: "blur(0px)",
                    duration: 0.6,
                    ease: "power2.out",
                });
            },
        });
    }, [reducedMotion]);

    // Set up animations for initial cards
    useEffect(() => {
        cardRefs.current.forEach((card) => {
            animateCard(card);
        });
    }, [animateCard]);

    // Infinite scroll implementation (Requirement 3.4)
    useEffect(() => {
        const loadMoreEl = loadMoreRef.current;
        if (!loadMoreEl || !hasMore || !initialLoaded) return;

        const observer = new IntersectionObserver(
            async (entries) => {
                if (entries[0].isIntersecting && !isLoading && hasMore) {
                    setIsLoading(true);
                    const nextPage = page + 1;

                    try {
                        const response = await fetchRecipes({ page: nextPage, limit: 8 });
                        setRecipes((prev) => [...prev, ...response.recipes]);
                        setHasMore(response.has_more);
                        setPage(nextPage);
                    } catch (error) {
                        console.error("Failed to load more recipes:", error);
                    } finally {
                        setIsLoading(false);
                    }
                }
            },
            { rootMargin: "200px" }
        );

        observer.observe(loadMoreEl);

        return () => observer.disconnect();
    }, [page, isLoading, hasMore, initialLoaded]);

    // Animate newly added cards
    useEffect(() => {
        recipes.forEach((recipe) => {
            const card = cardRefs.current.get(recipe.id);
            if (card && !card.dataset.animated) {
                card.dataset.animated = "true";
                animateCard(card);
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

    return (
        <section
            ref={sectionRef}
            className="relative bg-gradient-to-b from-background via-background to-secondary/30 px-4 py-20 md:px-8 lg:px-16"
            aria-label="Recipe grid"
        >
            {/* Decorative background elements */}
            <div className="absolute top-0 left-1/4 h-96 w-96 rounded-full bg-gradient-to-br from-orange-500/5 to-amber-500/5 blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-gradient-to-tl from-rose-500/5 to-orange-500/5 blur-3xl" />

            <div className="relative mx-auto max-w-7xl">
                {/* Section header with gradient text */}
                <div className="mb-16 text-center">
                    <h2 className="mb-4 text-3xl font-extrabold md:text-4xl lg:text-5xl">
                        <span className="bg-gradient-to-r from-foreground via-foreground to-muted-foreground bg-clip-text">探索更多</span>
                        <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">美食</span>
                    </h2>
                    <p className="text-lg text-muted-foreground">
                        发现适合你口味的精选食谱
                    </p>
                </div>

                {/* Masonry grid - 2-3 columns responsive (Requirement 15.2) */}
                <div
                    ref={gridRef}
                    className="columns-1 gap-4 sm:columns-2 lg:columns-3"
                    style={{ columnGap: "1rem" }}
                >
                    {recipes.map((recipe) => (
                        <div
                            key={recipe.id}
                            ref={(el) => setCardRef(recipe.id, el)}
                            className="mb-4 break-inside-avoid"
                            style={{ opacity: reducedMotion ? 1 : 0 }}
                        >
                            <RecipeCard recipe={recipe} />
                        </div>
                    ))}
                </div>

                {/* Load more trigger */}
                <div ref={loadMoreRef} className="mt-8 flex justify-center">
                    {isLoading && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                            <span>加载中...</span>
                        </div>
                    )}
                    {!hasMore && (
                        <p className="text-muted-foreground">已加载全部食谱</p>
                    )}
                </div>
            </div>
        </section>
    );
}

interface RecipeCardProps {
    recipe: Recipe;
}

function RecipeCard({ recipe }: RecipeCardProps) {
    const router = useRouter();
    // Vary card heights and border radius for organic masonry effect
    const heights = ["h-64", "h-72", "h-80", "h-96"];
    const radiusStyles = [
        "rounded-3xl",
        "rounded-[2rem_1rem_2rem_1rem]",
        "rounded-[1rem_2rem_1rem_2rem]",
        "rounded-[1.5rem_2.5rem_1.5rem_2.5rem]",
    ];
    const heightClass = heights[recipe.id % heights.length];
    const radiusClass = radiusStyles[recipe.id % radiusStyles.length];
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
            <article className={`group relative ${heightClass} ${radiusClass} cursor-pointer overflow-hidden bg-card shadow-lg shadow-black/5 dark:shadow-black/20 transition-all duration-500 hover:shadow-xl hover:shadow-orange-500/10 hover:-translate-y-1`}>
                {/* Image */}
                <div
                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                    style={{ backgroundImage: `url('${recipe.cover_url}')` }}
                />

                {/* Multi-layer gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-85" />
                <div className="absolute inset-0 bg-gradient-to-br from-orange-900/0 via-transparent to-rose-900/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                {/* Content */}
                <div className="absolute inset-x-0 bottom-0 p-5 transform transition-transform duration-300 group-hover:translate-y-[-4px]">
                    {/* Tags with varied styling */}
                    <div className="mb-3 flex flex-wrap gap-1.5">
                        {recipe.preview_tags.slice(0, 2).map((tag, index) => (
                            <span
                                key={tag}
                                className={`rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur-md ${index === 0
                                    ? "bg-gradient-to-r from-orange-500/70 to-amber-500/70 text-white"
                                    : "bg-white/15 text-white/90"
                                    }`}
                            >
                                {tag}
                            </span>
                        ))}
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-white leading-tight">
                        {recipe.title}
                    </h3>

                    {/* Duration with icon */}
                    <p className="mt-2 flex items-center gap-1.5 text-sm text-white/70">
                        <span className="inline-block h-1 w-1 rounded-full bg-orange-400" />
                        {durationMinutes} 分钟
                    </p>
                </div>
            </article>
        </Link>
    );
}
