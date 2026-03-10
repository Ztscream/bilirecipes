"use client";

import { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TypewriterText } from "./TypewriterText";

if (typeof window !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
}

interface HeroSectionProps {
    reducedMotion?: boolean;
}

export function HeroSection({ reducedMotion = false }: HeroSectionProps) {
    const sectionRef = useRef<HTMLElement>(null);
    const backgroundRef = useRef<HTMLDivElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const hasAnimatedRef = useRef(false);

    useEffect(() => {
        if (hasAnimatedRef.current || reducedMotion) return;

        const background = backgroundRef.current;
        const title = titleRef.current;

        if (!background || !title) return;

        hasAnimatedRef.current = true;

        // Initial state: blur 20px (Requirement 12.1)
        gsap.set(background, { filter: "blur(20px)" });

        // Initial state: title at Z-axis -1000 (Requirement 12.2)
        gsap.set(title, {
            scale: 0.3,
            opacity: 0,
            z: -1000,
            transformPerspective: 1000
        });

        // Create timeline for hero animation
        const tl = gsap.timeline({ delay: 0.3 });

        // Animate title from Z-axis -1000 scaling into view (Requirement 12.2)
        tl.to(title, {
            scale: 1,
            opacity: 1,
            z: 0,
            duration: 1.2,
            ease: "power3.out",
        });

        // After title animation, reduce blur from 20px to 5px over 1.5s (Requirement 12.3)
        tl.to(background, {
            filter: "blur(5px)",
            duration: 1.5,
            ease: "power2.out",
        }, "-=0.5");

        return () => {
            tl.kill();
        };
    }, [reducedMotion]);

    return (
        <section
            ref={sectionRef}
            className="relative h-[100dvh] min-h-screen w-full overflow-hidden"
            aria-label="Hero section"
        >
            {/* Background image with blur effect - scale up slightly to prevent edge gaps when blurred */}
            <div
                ref={backgroundRef}
                className="absolute -inset-4 scale-105 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: "url('https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1920&q=80')",
                    filter: reducedMotion ? "blur(5px)" : "blur(20px)",
                }}
            />

            {/* Gradient overlay with warm tones for text contrast */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/70" />
            <div className="absolute inset-0 bg-gradient-to-tr from-orange-900/20 via-transparent to-amber-900/10" />

            {/* Title content */}
            <div className="relative z-10 flex h-full w-full max-w-7xl mx-auto px-6">
                {/* Left side - Features */}
                <div className="hidden lg:flex flex-col justify-center items-start w-1/3 pr-8">
                    <div className="space-y-8">
                        <div className="flex items-center gap-4">
                            <span className="text-4xl">🎬</span>
                            <p className="text-xl text-white/80 md:text-2xl">
                                看完视频就想做？粘贴链接搞定
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-4xl">📖</span>
                            <p className="text-xl text-white/80 md:text-2xl">
                                不用暂停倒带，步骤全给你写好
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-4xl">🌶️</span>
                            <p className="text-xl text-white/80 md:text-2xl">
                                怕辣？素食？统统帮你调整
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-4xl">🛒</span>
                            <p className="text-xl text-white/80 md:text-2xl">
                                买啥一目了然，告别超市迷路
                            </p>
                        </div>
                    </div>
                </div>

                {/* Center - Main content */}
                <div className="flex flex-col items-center justify-center flex-1">
                    <h1
                        ref={titleRef}
                        className="text-[120px] font-extrabold tracking-tight text-white md:text-[180px] lg:text-[220px]"
                        style={{
                            opacity: reducedMotion ? 1 : 0,
                            textShadow: "0 4px 30px rgba(0,0,0,0.3)",
                        }}
                    >
                        HELLO
                    </h1>
                    {/* Typewriter text above subtitle */}
                    <div className="mt-2 h-100 text-2xl font-semibold text-white md:text-3xl lg:text-4xl max-w-3xl text-center">
                        <TypewriterText
                            phrases={[
                                "日啖荔枝三百颗，不辞长作岭南人",
                                "长江绕郭知鱼美，好竹连山觉笋香",
                                "小饼如嚼月，中有酥和饴",
                                "绿蚁新醅酒，红泥小火炉",
                                "桃花流水鳜鱼肥，青箬笠，绿蓑衣",
                                "净洗铛，少着水，火候足时他自美",
                                "唯有美食与爱，不可辜负",
                                "人生苦短，再来一碗！",
                                "只要我吃得够快，体重就追不上我",
                                "好吃多吃点，不好吃也得吃点",
                                "星河滚烫，不如麻辣烫",
                                "让我们红尘作伴，吃得白白胖胖",
                                "唯一拿得起放得下的，就是筷子",
                                "明知会胖，还是迎头而上",
                                "一个想减肥，一个是吃货",
                                "卡路里充值成功，继续战斗！",
                                "恋爱可以慢慢谈，肉必须趁热吃",
                                "天要我胖，我不得不胖",
                                "晒美食，是对平凡生活的热爱",
                                "民以食为天，吃货以美食为信仰",
                            ]}
                            typingSpeed={80}
                            deletingSpeed={40}
                            pauseDuration={2500}
                        />
                    </div>
                    <p className="mt-4 text-lg text-white/80 md:text-xl">
                        发现美食，享受生活
                    </p>
                </div>

                {/* Right side - placeholder for balance */}
                <div className="hidden lg:block w-1/3" />
            </div>

            {/* Scroll indicator with organic shape */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
                <div className="h-14 w-7 rounded-full border-2 border-white/40 p-1.5 backdrop-blur-sm bg-white/5">
                    <div className="h-3 w-full rounded-full bg-gradient-to-b from-white/90 to-white/50" />
                </div>
            </div>

            {/* Decorative blob shapes */}
            <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-gradient-to-br from-orange-500/20 to-amber-500/10 blur-3xl" />
            <div className="absolute -top-20 -right-20 h-80 w-80 rounded-full bg-gradient-to-bl from-rose-500/15 to-orange-500/10 blur-3xl" />
        </section>
    );
}
