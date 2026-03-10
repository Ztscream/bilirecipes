"use client";

import React from "react";
import { cn } from "@/lib/utils";

type OverlayVariant = "gradient" | "full" | "scrim";

interface ImageOverlayProps {
    /** The type of overlay to apply */
    variant?: OverlayVariant;
    /** Additional CSS classes */
    className?: string;
    /** Children elements (typically text content) */
    children?: React.ReactNode;
    /** Image source URL */
    src?: string;
    /** Alt text for the image */
    alt?: string;
    /** Whether to apply text shadow for additional contrast */
    textShadow?: boolean;
}

/**
 * ImageOverlay - Provides gradient overlays for text-over-image scenarios
 * Ensures WCAG AA contrast ratio compliance
 * Requirements 14.3: Gradient overlay on text-over-image
 * 
 * Variants:
 * - gradient: Bottom-to-top gradient, ideal for cards with text at bottom
 * - full: Semi-transparent overlay covering entire image
 * - scrim: Lighter gradient for subtle text protection
 */
export function ImageOverlay({
    variant = "gradient",
    className,
    children,
    src,
    alt = "",
    textShadow = true,
}: ImageOverlayProps) {
    const overlayClass = {
        gradient: "image-overlay-gradient",
        full: "image-overlay-full",
        scrim: "image-overlay-scrim",
    }[variant];

    return (
        <div className={cn("relative overflow-hidden", overlayClass, className)}>
            {src && (
                <img
                    src={src}
                    alt={alt}
                    className="absolute inset-0 w-full h-full object-cover"
                />
            )}
            {children && (
                <div
                    className={cn(
                        "relative z-10",
                        textShadow && "text-shadow-contrast"
                    )}
                >
                    {children}
                </div>
            )}
        </div>
    );
}

/**
 * Standalone overlay component for wrapping existing content
 */
interface OverlayProps {
    variant?: OverlayVariant;
    className?: string;
}

export function Overlay({ variant = "gradient", className }: OverlayProps) {
    const overlayStyles = {
        gradient: `
      bg-gradient-to-t 
      from-black/70 via-black/40 via-30% via-black/10 via-60% to-transparent
      dark:from-black/80 dark:via-black/50 dark:via-30% dark:via-black/20 dark:via-60%
    `,
        full: "bg-black/40 dark:bg-black/50",
        scrim: `
      bg-gradient-to-b 
      from-transparent via-transparent via-40% to-black/60
      dark:to-black/75
    `,
    }[variant];

    return (
        <div
            className={cn(
                "absolute inset-0 pointer-events-none",
                overlayStyles,
                className
            )}
            aria-hidden="true"
        />
    );
}

export default ImageOverlay;
