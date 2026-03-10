"use client";

import { useRef, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { fetchRecipes, type Recipe } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

interface FeaturedCard {
    id: number;
    title: string;
    description: string;
    imageUrl: string;
    tags: string[];
}

interface StackedCardsSectionProps {
    reducedMotion?: boolean;
}

// Convert Recipe to FeaturedCard format
function recipeToFeaturedCard(recipe: Recipe): FeaturedCard {
    const durationMinutes = Math.ceil(recipe.duration / 60);
    return {
        id: recipe.id,
        title: recipe.title,
        description: recipe.preview_tags.slice(0, 2).join(" · ") || "精选美食",
        imageUrl: recipe.cover_url,
        tags: [...recipe.preview_tags.slice(0, 2), `${durationMinutes}分钟`],
    };
}

export function StackedCardsSection({ reducedMotion = false }: StackedCardsSectionProps) {
    const containerRef = useRef<HTMLElement>(null);
    const [featuredCards, setFeaturedCards] = useState<FeaturedCard[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Load featured recipes (random order for variety on each page load)
    useEffect(() => {
        const loadFeatured = async () => {
            try {
                const response = await fetchRecipes({ limit: 3, random: true });
                setFeaturedCards(response.recipes.map(recipeToFeaturedCard));
            } catch (error) {
                console.error("Failed to load featured recipes:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadFeatured();
    }, []);

    // Initialize scroll-based opacity animations (no pin - using CSS sticky instead)
    useEffect(() => {
        if (reducedMotion || isLoading || featuredCards.length === 0) return;

        const container = containerRef.current;
        if (!container) return;

        const cards = container.querySelectorAll<HTMLDivElement>(".stacked-card");
        if (cards.length === 0) return;

        const ctx = gsap.context(() => {
            cards.forEach((card, index) => {
                if (index < cards.length - 1) {
                    // Fade out cards as they scroll away
                    gsap.to(card, {
                        opacity: 0.3,
                        scale: 0.95,
                        ease: "none",
                        scrollTrigger: {
                            trigger: card,
                            start: "bottom bottom",
                            end: "bottom top",
                            scrub: true,
                        },
                    });
                }

                // Parallax effect for background images
                const imageEl = card.querySelector(".card-image");
                if (imageEl) {
                    gsap.to(imageEl, {
                        yPercent: -10,
                        ease: "none",
                        scrollTrigger: {
                            trigger: card,
                            start: "top bottom",
                            end: "bottom top",
                            scrub: true,
                        },
                    });
                }
            });
        }, container);

        return () => {
            ctx.revert();
        };
    }, [reducedMotion, isLoading, featuredCards]);

    if (isLoading) {
        return (
            <section className="relative h-[90vh] flex items-center justify-center bg-background">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <span>加载精选食谱...</span>
                </div>
            </section>
        );
    }

    if (featuredCards.length === 0) {
        return null;
    }

    return (
        <section
            ref={containerRef}
            className="relative"
            aria-label="Featured recipes"
        >
            {featuredCards.map((card, index) => (
                <div
                    key={`featured-${card.id}`}
                    className="stacked-card sticky top-0 h-[90vh] w-full overflow-hidden"
                    style={{ zIndex: index + 1 }}
                >
                    {/* Background image with parallax */}
                    <div
                        className="card-image absolute inset-0 scale-110 bg-cover bg-center bg-no-repeat"
                        style={{ backgroundImage: `url('${card.imageUrl}')` }}
                    />

                    {/* Multi-layer gradient overlay for depth */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-900/20 via-transparent to-rose-900/10" />

                    {/* Card content */}
                    <div className="card-text relative z-10 flex h-full flex-col justify-end p-8 md:p-16 lg:p-24">
                        <div className="max-w-2xl">
                            {/* Tags with varied styling */}
                            <div className="mb-4 flex flex-wrap gap-2">
                                {card.tags.map((tag, tagIndex) => (
                                    <span
                                        key={`${card.id}-tag-${tagIndex}`}
                                        className={`rounded-full px-4 py-1.5 text-sm font-medium backdrop-blur-md transition-transform hover:scale-105 ${tagIndex === 0
                                            ? "bg-gradient-to-r from-orange-500/80 to-amber-500/80 text-white"
                                            : "bg-white/15 text-white/90 border border-white/20"
                                            }`}
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>

                            {/* Title */}
                            <h2 className="mb-4 text-4xl font-extrabold text-white md:text-5xl lg:text-6xl">
                                {card.title}
                            </h2>

                            {/* Description */}
                            <p className="mb-6 text-lg text-white/80 md:text-xl">
                                {card.description}
                            </p>

                            {/* CTA Button with gradient */}
                            <RecipeLink recipeId={card.id} />
                        </div>
                    </div>
                </div>
            ))}
        </section>
    );
}


// Recipe link component with auth check
function RecipeLink({ recipeId }: { recipeId: number }) {
    const router = useRouter();

    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        if (!isAuthenticated()) {
            router.push("/login");
            return;
        }
        router.push(`/recipe/${recipeId}`);
    };

    return (
        <Link
            href={`/recipe/${recipeId}`}
            onClick={handleClick}
            className="inline-block rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-8 py-3 font-medium text-white shadow-lg shadow-orange-500/25 transition-all hover:scale-105 hover:shadow-xl hover:shadow-orange-500/30"
        >
            查看详情
        </Link>
    );
}
