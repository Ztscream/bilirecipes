"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark" | "system";

interface ThemeContextValue {
    theme: Theme;
    resolvedTheme: "light" | "dark";
    setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

/**
 * ThemeProvider - Handles system preference detection and theme switching
 * Requirements 14.1, 14.2: Automatic color scheme detection
 * Requirements 14.4: 300ms color transition (handled in CSS)
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setTheme] = useState<Theme>("system");
    const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
    const [mounted, setMounted] = useState(false);

    // Handle system preference detection
    useEffect(() => {
        // Initialize theme from localStorage and system preference
        const initializeTheme = () => {
            setMounted(true);

            // Get stored theme preference or default to system
            const storedTheme = localStorage.getItem("bilirecipe-theme") as Theme | null;
            if (storedTheme) {
                setTheme(storedTheme);
            }

            // Detect system preference
            const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
            const currentTheme = storedTheme || "system";
            if (currentTheme === "system") {
                setResolvedTheme(mediaQuery.matches ? "dark" : "light");
            } else {
                setResolvedTheme(currentTheme as "light" | "dark");
            }
        };

        initializeTheme();

        // Listen for system preference changes
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handleChange = (e: MediaQueryListEvent) => {
            if (theme === "system") {
                setResolvedTheme(e.matches ? "dark" : "light");
            }
        };

        mediaQuery.addEventListener("change", handleChange);
        return () => mediaQuery.removeEventListener("change", handleChange);
    }, [theme]);

    // Apply theme class to document
    useEffect(() => {
        if (!mounted) return;

        const root = document.documentElement;

        // Remove existing theme classes
        root.classList.remove("light", "dark");

        // Add resolved theme class
        root.classList.add(resolvedTheme);
    }, [resolvedTheme, mounted]);

    // Handle theme change
    const handleSetTheme = (newTheme: Theme) => {
        setTheme(newTheme);
        localStorage.setItem("bilirecipe-theme", newTheme);

        if (newTheme === "system") {
            const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
            setResolvedTheme(mediaQuery.matches ? "dark" : "light");
        } else {
            setResolvedTheme(newTheme);
        }
    };

    // Prevent flash of incorrect theme
    if (!mounted) {
        return null;
    }

    return (
        <ThemeContext.Provider
            value={{
                theme,
                resolvedTheme,
                setTheme: handleSetTheme,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    return context;
}
