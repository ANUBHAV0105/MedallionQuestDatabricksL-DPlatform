// ============================================
// THE MEDALLION QUEST - Core Type Definitions
// ============================================

export type MedallionTier = 'bronze' | 'silver' | 'gold' | 'platinum';

export type QuestStatus = 'locked' | 'available' | 'in_progress' | 'completed';

export type QuestDifficulty = 'initiate' | 'apprentice' | 'master' | 'legend';

// User Profile & Progress
export interface UserProfile {
    id: string;
    username: string;
    avatarUrl?: string;
    title: string;
    currentTier: MedallionTier;
    xp: number;
    totalXp: number;
    level: number;
    sparkEnergy: number;
    maxSparkEnergy: number;
    streak: number;
    questsCompleted: number;
    achievements: Achievement[];
    unlockedMedallions: MedallionTier[];
    createdAt: Date;
}

// Quest System
export interface Quest {
    id: string;
    name: string;
    description: string;
    tier: MedallionTier;
    category: string;
    difficulty: QuestDifficulty;
    xpReward: number;
    sparkCost: number;
    estimatedTime: string;
    status: QuestStatus;
    prerequisites: string[];
    objectives: QuestObjective[];
    bossDescription?: string;
    technicalSkill: string;
    codeTemplate?: string;
    validationHints: string[];
    completedAt?: Date;
}

export interface QuestObjective {
    id: string;
    description: string;
    completed: boolean;
    type: 'code' | 'quiz' | 'challenge';
}

// Medallion System
export interface Medallion {
    tier: MedallionTier;
    name: string;
    title: string;
    description: string;
    requiredXp: number;
    icon: string;
    color: string;
    glowClass: string;
    quests: Quest[];
    unlocked: boolean;
    progress: number;
}

// Achievement System
export interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    unlockedAt?: Date;
}

// Code Validation
export interface ValidationResult {
    success: boolean;
    message: string;
    score: number;
    hints: string[];
    xpEarned?: number;
    errors?: CodeError[];
}

export interface CodeError {
    line: number;
    message: string;
    severity: 'error' | 'warning' | 'info';
}

// Leaderboard
export interface LeaderboardEntry {
    rank: number;
    userId: string;
    username: string;
    avatarUrl?: string;
    title: string;
    xp: number;
    tier: MedallionTier;
    questsCompleted: number;
}

// API Response Types
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface ProgressUpdate {
    xpGained: number;
    newTotalXp: number;
    levelUp?: boolean;
    newLevel?: number;
    newTitle?: string;
    medallionUnlocked?: MedallionTier;
    achievementsUnlocked?: Achievement[];
}

// Rank Titles by Level
export const RANK_TITLES: Record<number, string> = {
    1: 'Data Novice',
    2: 'Spark Initiate',
    3: 'Cloud Fetcher',
    4: 'Stream Apprentice',
    5: 'Pipeline Builder',
    6: 'Delta Refiner',
    7: 'Schema Artisan',
    8: 'Catalog Keeper',
    9: 'Insight Seeker',
    10: 'AI Practitioner',
    11: 'Model Architect',
    12: 'Vector Voyager',
    13: 'Governance Guardian',
    14: 'Security Sentinel',
    15: 'Cost Commander',
    16: 'Lakehouse Legend',
};

// XP Requirements per Level
export const XP_PER_LEVEL: Record<number, number> = {
    1: 0,
    2: 500,
    3: 1500,
    4: 3000,
    5: 5000,
    6: 8000,
    7: 12000,
    8: 17000,
    9: 23000,
    10: 30000,
    11: 40000,
    12: 52000,
    13: 65000,
    14: 80000,
    15: 100000,
    16: 125000,
};
