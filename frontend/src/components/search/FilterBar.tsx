"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { RecipeFilters } from "@/app/search/page";

interface FilterBarProps {
    filters: RecipeFilters;
    onFilterChange: (filters: RecipeFilters) => void;
}

interface FilterOption {
    label: string;
    value: string;
}

const FILTER_OPTIONS: Record<keyof RecipeFilters, FilterOption[]> = {
    time: [
        { label: "15分钟内", value: "15分钟内" },
        { label: "30分钟内", value: "30分钟内" },
        { label: "1小时内", value: "1小时内" },
        { label: "1小时以上", value: "1小时以上" },
    ],
    difficulty: [
        { label: "简单", value: "简单" },
        { label: "中等", value: "中等" },
        { label: "进阶", value: "进阶" },
    ],
    cuisine: [
        { label: "川菜", value: "川菜" },
        { label: "粤菜", value: "粤菜" },
        { label: "鲁菜", value: "鲁菜" },
        { label: "苏菜", value: "苏菜" },
        { label: "浙菜", value: "浙菜" },
        { label: "闽菜", value: "闽菜" },
        { label: "湘菜", value: "湘菜" },
        { label: "徽菜", value: "徽菜" },
        { label: "西餐", value: "西餐" },
        { label: "日料", value: "日料" },
    ],
    other: [
        { label: "家常菜", value: "家常菜" },
        { label: "快手菜", value: "快手菜" },
        { label: "下饭菜", value: "下饭菜" },
        { label: "素食", value: "素食" },
        { label: "低卡", value: "低卡" },
        { label: "烘焙", value: "烘焙" },
        { label: "甜点", value: "甜点" },
        { label: "饮品", value: "饮品" },
    ],
};

const FILTER_LABELS: Record<keyof RecipeFilters, string> = {
    time: "时间",
    difficulty: "难度",
    cuisine: "菜系",
    other: "分类",
};

export function FilterBar({ filters, onFilterChange }: FilterBarProps) {
    const [openFilter, setOpenFilter] = useState<keyof RecipeFilters | null>(null);

    const handleToggleOption = useCallback((filterKey: keyof RecipeFilters, value: string) => {
        const currentValues = filters[filterKey];
        const newValues = currentValues.includes(value)
            ? currentValues.filter((v) => v !== value)
            : [...currentValues, value];
        onFilterChange({ ...filters, [filterKey]: newValues });
    }, [filters, onFilterChange]);

    const handleReset = useCallback((filterKey: keyof RecipeFilters) => {
        onFilterChange({ ...filters, [filterKey]: [] });
    }, [filters, onFilterChange]);

    const toggleFilter = useCallback((filterKey: keyof RecipeFilters) => {
        setOpenFilter((prev) => (prev === filterKey ? null : filterKey));
    }, []);

    const closeDropdown = useCallback(() => {
        setOpenFilter(null);
    }, []);

    return (
        <div className="flex items-center gap-2 overflow-visible">
            {(Object.keys(FILTER_OPTIONS) as Array<keyof RecipeFilters>).map((filterKey) => (
                <FilterDropdown
                    key={filterKey}
                    label={FILTER_LABELS[filterKey]}
                    options={FILTER_OPTIONS[filterKey]}
                    selectedValues={filters[filterKey]}
                    isOpen={openFilter === filterKey}
                    onToggle={() => toggleFilter(filterKey)}
                    onToggleOption={(value) => handleToggleOption(filterKey, value)}
                    onReset={() => handleReset(filterKey)}
                    onClose={closeDropdown}
                />
            ))}
        </div>
    );
}


interface FilterDropdownProps {
    label: string;
    options: FilterOption[];
    selectedValues: string[];
    isOpen: boolean;
    onToggle: () => void;
    onToggleOption: (value: string) => void;
    onReset: () => void;
    onClose: () => void;
}

function FilterDropdown({
    label,
    options,
    selectedValues,
    isOpen,
    onToggle,
    onToggleOption,
    onReset,
    onClose,
}: FilterDropdownProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const hasValue = selectedValues.length > 0;

    useEffect(() => {
        if (!isOpen) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                onClose();
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen, onClose]);

    useEffect(() => {
        if (!isOpen) return;
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
    }, [isOpen, onClose]);

    // Display text for button
    const displayText = hasValue
        ? selectedValues.length === 1
            ? selectedValues[0]
            : `${label}(${selectedValues.length})`
        : label;

    return (
        <div className="relative" ref={containerRef}>
            <button
                onClick={onToggle}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all whitespace-nowrap cursor-pointer active:scale-95 ${hasValue ? "bg-primary text-primary-foreground" : "bg-secondary/80 text-foreground hover:bg-secondary border border-border/50"}`}
            >
                <span>{displayText}</span>
                <svg
                    className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            <div
                className="absolute left-0 top-full z-[9999] mt-2 min-w-[260px] rounded-2xl bg-zinc-900 p-4 shadow-2xl border border-zinc-700"
                style={{ display: isOpen ? "block" : "none" }}
            >
                <div className="mb-3 pb-2 border-b border-zinc-700">
                    <span className="text-sm font-medium text-zinc-400">选择{label}（可多选）</span>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-4">
                    {options.map((option) => {
                        const isSelected = selectedValues.includes(option.value);
                        return (
                            <button
                                key={option.value}
                                onClick={() => onToggleOption(option.value)}
                                className={`rounded-xl px-3 py-2.5 text-sm text-center transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 ${isSelected ? "bg-primary text-primary-foreground" : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700"}`}
                            >
                                {isSelected && (
                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                )}
                                {option.label}
                            </button>
                        );
                    })}
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-zinc-700">
                    <button
                        onClick={onReset}
                        className={`text-sm ${hasValue ? "text-zinc-400 hover:text-zinc-200" : "text-zinc-600 cursor-not-allowed"}`}
                        disabled={!hasValue}
                    >
                        重置
                    </button>
                    <button
                        onClick={onClose}
                        className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 active:scale-95"
                    >
                        完成
                    </button>
                </div>
            </div>
        </div>
    );
}
