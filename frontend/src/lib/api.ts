// API configuration and service functions

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface Recipe {
    id: number;
    bvid: string;
    title: string;
    cover_url: string;
    duration: number;
    preview_tags: string[];
    added_at: string;
}

export interface RecipeListResponse {
    recipes: Recipe[];
    total: number;
    page: number;
    has_more: boolean;
}

export interface RecipeFilters {
    keyword?: string;
    time?: string;
    difficulty?: string;
    cuisine?: string;
    other?: string;
    page?: number;
    limit?: number;
    random?: boolean;
}

export async function fetchRecipes(filters: RecipeFilters = {}): Promise<RecipeListResponse> {
    const params = new URLSearchParams();

    if (filters.keyword) params.set("keyword", filters.keyword);
    if (filters.time) params.set("time", filters.time);
    if (filters.difficulty) params.set("difficulty", filters.difficulty);
    if (filters.cuisine) params.set("cuisine", filters.cuisine);
    if (filters.other) params.set("other", filters.other);
    if (filters.page) params.set("page", filters.page.toString());
    if (filters.limit) params.set("limit", filters.limit.toString());
    if (filters.random) params.set("random", "true");

    const url = `${API_BASE_URL}/recipes${params.toString() ? `?${params.toString()}` : ""}`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data.data as RecipeListResponse;
}

export async function fetchRecipeById(id: number): Promise<Recipe | null> {
    const url = `${API_BASE_URL}/recipes/${id}`;
    const response = await fetch(url);

    if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data.data as Recipe;
}

// Recipe step generation types
export interface RecipeStep {
    step_number: number;
    time_range: string;
    description: string;
}

export interface Ingredient {
    name: string;
    amount: string;
}

export interface GeneratedRecipe {
    steps: RecipeStep[];
    ingredients?: Ingredient[];
    nutrition?: Record<string, string>;
    tips?: string[];
}

export interface GenerateRecipeError {
    code: string;
    message: string;
}

/**
 * Generate personalized recipe steps using LLM
 * Requires authentication
 */
export async function generateRecipeSteps(
    recipeId: number,
    token: string
): Promise<GeneratedRecipe> {
    const url = `${API_BASE_URL}/recipes/${recipeId}/generate`;
    const response = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
    });

    const data = await response.json();

    if (!response.ok) {
        const error: GenerateRecipeError = {
            code: data.error?.code || "UNKNOWN_ERROR",
            message: data.error?.message || "生成失败，请稍后重试",
        };
        throw error;
    }

    return data.data as GeneratedRecipe;
}

// Video parsing types
export interface ParseVideoRequest {
    url: string;
}

export interface ParseVideoResult {
    video_title: string;
    steps: RecipeStep[];
    ingredients: Ingredient[];
    nutrition?: Record<string, string>;
    tips?: string[];
}

/**
 * Parse a Bilibili video URL and generate recipe content
 * POST to /recipes/parse with url in body
 */
export async function parseVideoUrl(url: string): Promise<ParseVideoResult> {
    const apiUrl = `${API_BASE_URL}/recipes/parse`;
    const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ url } as ParseVideoRequest),
    });

    const data = await response.json();

    if (!response.ok) {
        const error: GenerateRecipeError = {
            code: data.error?.code || "UNKNOWN_ERROR",
            message: data.error?.message || "解析失败，请稍后重试",
        };
        throw error;
    }

    return data.data as ParseVideoResult;
}
