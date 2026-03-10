"use client";

import { useState, useEffect, useSyncExternalStore, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SearchBar } from "@/components/search/SearchBar";
import { FilterBar } from "@/components/search/FilterBar";
import { SearchResults } from "@/components/search/SearchResults";
import { isAuthenticated } from "@/lib/auth";

// Custom hook to detect prefers-reduced-motion
function useReducedMotion(): boolean {
    return useSyncExternalStore(
        (callback) => {
            if (typeof window === "undefined") return () => { };
            const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
            mediaQuery.addEventListener("change", callback);
            return () => mediaQuery.removeEventListener("change", callback);
        },
        () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        () => false
    );
}

export interface RecipeFilters {
    time: string[];
    difficulty: string[];
    cuisine: string[];
    other: string[];
}

function SearchPageContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const reducedMotion = useReducedMotion();

    // Check authentication on mount
    useEffect(() => {
        if (!isAuthenticated()) {
            router.replace("/login");
        }
    }, [router]);

    // Pre-fill keyword from URL (Requirement 4.1)
    const [keyword, setKeyword] = useState(searchParams.get("keyword") || "");

    // Filter state (Requirement 4.2, 4.3)
    const [filters, setFilters] = useState<RecipeFilters>({
        time: searchParams.get("time")?.split(",").filter(Boolean) || [],
        difficulty: searchParams.get("difficulty")?.split(",").filter(Boolean) || [],
        cuisine: searchParams.get("cuisine")?.split(",").filter(Boolean) || [],
        other: searchParams.get("other")?.split(",").filter(Boolean) || [],
    });

    // Update URL when filters change
    useEffect(() => {
        const params = new URLSearchParams();
        if (keyword) params.set("keyword", keyword);
        if (filters.time.length) params.set("time", filters.time.join(","));
        if (filters.difficulty.length) params.set("difficulty", filters.difficulty.join(","));
        if (filters.cuisine.length) params.set("cuisine", filters.cuisine.join(","));
        if (filters.other.length) params.set("other", filters.other.join(","));

        const newUrl = params.toString() ? `?${params.toString()}` : "";
        router.replace(`/search${newUrl}`, { scroll: false });
    }, [keyword, filters, router]);

    const handleSearch = (newKeyword: string) => {
        setKeyword(newKeyword);
    };

    const handleFilterChange = (newFilters: RecipeFilters) => {
        setFilters(newFilters);
    };

    const handleResetFilter = (filterKey: keyof RecipeFilters, value?: string) => {
        if (value) {
            // Remove specific value from array
            setFilters((prev) => ({
                ...prev,
                [filterKey]: prev[filterKey].filter((v) => v !== value),
            }));
        } else {
            // Clear all values for this filter
            setFilters((prev) => ({ ...prev, [filterKey]: [] }));
        }
    };

    const handleResetAllFilters = () => {
        setFilters({
            time: [],
            difficulty: [],
            cuisine: [],
            other: [],
        });
    };

    // Get active filter tags for display
    const activeFilters = Object.entries(filters)
        .flatMap(([key, values]) =>
            (values as string[]).map((value: string) => ({ key: key as keyof RecipeFilters, value }))
        );

    return (
        <main className="min-h-screen bg-background">
            {/* Back button */}
            <button
                onClick={() => router.push("/")}
                className="fixed left-4 top-4 z-[60] flex items-center gap-1 text-primary font-medium hover:text-primary/80 transition-colors bg-card/80 backdrop-blur-sm px-3 py-2 rounded-full shadow-sm border border-border"
                aria-label="返回首页"
            >
                <ArrowLeft className="h-5 w-5" />
                <span>返回</span>
            </button>

            {/* Fixed search bar (Requirement 4.1) */}
            <div className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
                <div className="mx-auto max-w-4xl px-4 py-4 pl-24">
                    <SearchBar
                        value={keyword}
                        onChange={handleSearch}
                        placeholder="搜索食谱..."
                    />
                </div>

                {/* Filter bar with 4 dropdown buttons (Requirement 4.2) */}
                <div className="border-t border-border/50 overflow-visible">
                    <div className="mx-auto max-w-4xl px-4 py-3 overflow-visible">
                        <FilterBar
                            filters={filters}
                            onFilterChange={handleFilterChange}
                        />
                    </div>
                </div>
            </div>

            {/* Search results (Requirement 4.1, 4.3) */}
            <div className="mx-auto max-w-4xl px-4 py-6">
                <SearchResults
                    keyword={keyword}
                    filters={filters}
                    activeFilters={activeFilters}
                    onRemoveFilter={handleResetFilter}
                    onClearAllFilters={handleResetAllFilters}
                    reducedMotion={reducedMotion}
                />
            </div>
        </main>
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={
            <main className="min-h-screen bg-background flex items-center justify-center">
                <div className="flex items-center gap-2 text-muted-foreground">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <span>加载中...</span>
                </div>
            </main>
        }>
            <SearchPageContent />
        </Suspense>
    );
}
