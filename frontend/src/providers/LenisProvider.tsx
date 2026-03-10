"use client";

import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
    useCallback,
    useSyncExternalStore,
    ReactNode,
} from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register GSAP plugins
if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

interface LenisContextValue {
    lenis: Lenis | null;
    isAutoFlow: boolean;
    toggleAutoFlow: () => void;
    stopScroll: () => void;
    startScroll: () => void;
}

const LenisContext = createContext<LenisContextValue>({
    lenis: null,
    isAutoFlow: false,
    toggleAutoFlow: () => { },
    stopScroll: () => { },
    startScroll: () => { },
});

export const useLenis = () => useContext(LenisContext);

interface LenisProviderProps {
    children: ReactNode;
}

const AUTO_FLOW_SPEED = 40; // 40 pixels per second (Requirement 11.1)
const AUTO_FLOW_RESUME_DELAY = 2000; // 2 seconds (Requirement 11.4)

// Store for Lenis instance to use with useSyncExternalStore
let lenisInstance: Lenis | null = null;
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
    listeners.add(callback);
    return () => listeners.delete(callback);
}

function getSnapshot() {
    return lenisInstance;
}

function getServerSnapshot() {
    return null;
}


export function LenisProvider({ children }: LenisProviderProps) {
    const lenisRef = useRef<Lenis | null>(null);
    const lenis = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    const [isAutoFlow, setIsAutoFlow] = useState(false);
    const autoFlowRef = useRef<number | null>(null);
    const lastScrollTimeRef = useRef<number>(0);
    const isPausedRef = useRef(false);
    const rafCallbackRef = useRef<((time: number) => void) | null>(null);

    // Initialize Lenis with lerp 0.07 (Requirement 10.1)
    useEffect(() => {
        const instance = new Lenis({
            lerp: 0.07, // Inertia effect as per Requirements 10.1
            smoothWheel: true,
            syncTouch: true,
        });

        lenisRef.current = instance;
        lenisInstance = instance;
        listeners.forEach((callback) => callback());

        // Synchronize Lenis with GSAP ScrollTrigger (Requirement 10.4)
        instance.on("scroll", ScrollTrigger.update);

        // Create RAF callback for GSAP ticker
        rafCallbackRef.current = (time: number) => {
            instance.raf(time * 1000);
        };

        gsap.ticker.add(rafCallbackRef.current);
        gsap.ticker.lagSmoothing(0);

        // Cleanup on unmount (Requirement 10.3)
        return () => {
            if (rafCallbackRef.current) {
                gsap.ticker.remove(rafCallbackRef.current);
            }
            instance.destroy();
            lenisInstance = null;
            lenisRef.current = null;
            listeners.forEach((callback) => callback());
            ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
        };
    }, []);

    // Auto-flow mode implementation (Requirements 11.1-11.4)
    const startAutoFlow = useCallback(() => {
        if (!lenisRef.current) return;

        let lastTime = performance.now();
        const currentLenis = lenisRef.current;

        const animate = (currentTime: number) => {
            if (!currentLenis) return;

            // Check if paused due to manual scroll (Requirement 11.4)
            if (isPausedRef.current) {
                const timeSinceScroll = currentTime - lastScrollTimeRef.current;
                if (timeSinceScroll < AUTO_FLOW_RESUME_DELAY) {
                    autoFlowRef.current = requestAnimationFrame(animate);
                    return;
                }
                isPausedRef.current = false;
            }

            const deltaTime = (currentTime - lastTime) / 1000;
            lastTime = currentTime;

            // Scroll at constant speed of 40px/s (Requirement 11.1)
            const scrollAmount = AUTO_FLOW_SPEED * deltaTime;
            currentLenis.scrollTo(currentLenis.scroll + scrollAmount, {
                immediate: true,
            });

            autoFlowRef.current = requestAnimationFrame(animate);
        };

        autoFlowRef.current = requestAnimationFrame(animate);
    }, []);

    const stopAutoFlow = useCallback(() => {
        if (autoFlowRef.current) {
            cancelAnimationFrame(autoFlowRef.current);
            autoFlowRef.current = null;
        }
    }, []);

    // Handle manual scroll during auto-flow (Requirement 11.4)
    useEffect(() => {
        if (!lenis || !isAutoFlow) return;

        const handleWheel = () => {
            lastScrollTimeRef.current = performance.now();
            isPausedRef.current = true;
        };

        const handleTouchMove = () => {
            lastScrollTimeRef.current = performance.now();
            isPausedRef.current = true;
        };

        window.addEventListener("wheel", handleWheel, { passive: true });
        window.addEventListener("touchmove", handleTouchMove, { passive: true });

        return () => {
            window.removeEventListener("wheel", handleWheel);
            window.removeEventListener("touchmove", handleTouchMove);
        };
    }, [lenis, isAutoFlow]);

    // Start/stop auto-flow based on state
    useEffect(() => {
        if (isAutoFlow) {
            startAutoFlow();
        } else {
            stopAutoFlow();
        }

        return () => stopAutoFlow();
    }, [isAutoFlow, startAutoFlow, stopAutoFlow]);

    const toggleAutoFlow = useCallback(() => {
        setIsAutoFlow((prev) => !prev);
    }, []);

    // Stop Lenis scroll (for modals)
    const stopScroll = useCallback(() => {
        if (lenisRef.current) {
            lenisRef.current.stop();
        }
        document.body.style.overflow = "hidden";
    }, []);

    // Start Lenis scroll (when modal closes)
    const startScroll = useCallback(() => {
        if (lenisRef.current) {
            lenisRef.current.start();
        }
        document.body.style.overflow = "";
    }, []);

    // Keyboard shortcut for auto-flow toggle (Requirement 11.1)
    // Press 'F' key or Ctrl+Shift+F to toggle auto-flow
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            // Ignore if user is typing in an input field
            const target = event.target as HTMLElement;
            if (
                target.tagName === "INPUT" ||
                target.tagName === "TEXTAREA" ||
                target.isContentEditable
            ) {
                return;
            }

            // Toggle auto-flow with 'F' key or Ctrl+Shift+F
            if (
                event.key.toLowerCase() === "f" &&
                !event.metaKey &&
                !event.altKey &&
                (!event.ctrlKey || (event.ctrlKey && event.shiftKey))
            ) {
                event.preventDefault();
                toggleAutoFlow();
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [toggleAutoFlow]);

    return (
        <LenisContext.Provider value={{ lenis, isAutoFlow, toggleAutoFlow, stopScroll, startScroll }}>
            {children}
        </LenisContext.Provider>
    );
}
