/**
 * Authentication utilities for client-side auth checks
 */

/**
 * Check if user is logged in by checking localStorage for token
 */
export function isAuthenticated(): boolean {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem("token");
}

/**
 * Get the current auth token
 */
export function getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("token");
}

/**
 * Get the current user ID
 */
export function getUserId(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("user_id");
}

/**
 * Get the current user nickname
 */
export function getNickname(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("nickname");
}

/**
 * Clear all auth data (logout)
 */
export function clearAuth(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem("token");
    localStorage.removeItem("user_id");
    localStorage.removeItem("nickname");
}
