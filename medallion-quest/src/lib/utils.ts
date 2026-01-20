import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatXP(xp: number): string {
    if (xp >= 1000000) {
        return `${(xp / 1000000).toFixed(1)}M`;
    }
    if (xp >= 1000) {
        return `${(xp / 1000).toFixed(1)}K`;
    }
    return xp.toString();
}

export function calculateLevel(xp: number): number {
    const levels = [0, 500, 1500, 3000, 5000, 8000, 12000, 17000, 23000, 30000, 40000, 52000, 65000, 80000, 100000, 125000];
    for (let i = levels.length - 1; i >= 0; i--) {
        if (xp >= levels[i]) {
            return i + 1;
        }
    }
    return 1;
}

export function calculateLevelProgress(xp: number): number {
    const levels = [0, 500, 1500, 3000, 5000, 8000, 12000, 17000, 23000, 30000, 40000, 52000, 65000, 80000, 100000, 125000];
    const currentLevel = calculateLevel(xp);
    if (currentLevel >= levels.length) return 100;

    const currentLevelXp = levels[currentLevel - 1];
    const nextLevelXp = levels[currentLevel];
    const progress = ((xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100;
    return Math.min(Math.max(progress, 0), 100);
}

export function getTierFromLevel(level: number): 'bronze' | 'silver' | 'gold' | 'platinum' {
    if (level <= 4) return 'bronze';
    if (level <= 8) return 'silver';
    if (level <= 12) return 'gold';
    return 'platinum';
}

export function getTierColor(tier: string): string {
    const colors: Record<string, string> = {
        bronze: '#cd7f32',
        silver: '#c0c0c0',
        gold: '#ffd700',
        platinum: '#b9f2ff',
    };
    return colors[tier] || '#ffffff';
}

export function getStreakMultiplier(streak: number): number {
    if (streak >= 100) return 2.5;
    if (streak >= 30) return 2.0;
    if (streak >= 14) return 1.5;
    if (streak >= 7) return 1.25;
    if (streak >= 3) return 1.1;
    return 1.0;
}
