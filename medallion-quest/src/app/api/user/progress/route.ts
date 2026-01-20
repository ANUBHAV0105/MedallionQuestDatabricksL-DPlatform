// ============================================
// API: GET/POST /api/user/progress
// Handle XP updates and medallion unlocking
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { mockUser } from '@/lib/data';
import { calculateLevel, getTierFromLevel } from '@/lib/utils';
import { RANK_TITLES, ProgressUpdate, MedallionTier } from '@/types';

// In-memory state (would be database in production)
let userState = { ...mockUser };

const MEDALLION_XP_THRESHOLDS: Record<MedallionTier, number> = {
    bronze: 0,
    silver: 3000,
    gold: 12000,
    platinum: 40000,
};

export async function GET() {
    try {
        // Recalculate derived values
        const level = calculateLevel(userState.xp);
        const tier = getTierFromLevel(level);

        const response = {
            success: true,
            data: {
                ...userState,
                level,
                currentTier: tier,
                title: RANK_TITLES[level] || 'Data Novice',
                nextLevelXp: getNextLevelXp(level),
                currentLevelXp: getCurrentLevelXp(level),
            },
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching user progress:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { action, xpAmount, questId, sparkCost } = body;

        let progressUpdate: ProgressUpdate = {
            xpGained: 0,
            newTotalXp: userState.xp,
        };

        switch (action) {
            case 'add_xp': {
                const previousLevel = calculateLevel(userState.xp);
                const previousTier = getTierFromLevel(previousLevel);

                // Apply streak multiplier
                const multiplier = getStreakMultiplier(userState.streak);
                const finalXp = Math.floor(xpAmount * multiplier);

                userState.xp += finalXp;
                userState.totalXp += finalXp;

                const newLevel = calculateLevel(userState.xp);
                const newTier = getTierFromLevel(newLevel);

                progressUpdate = {
                    xpGained: finalXp,
                    newTotalXp: userState.xp,
                    levelUp: newLevel > previousLevel,
                    newLevel: newLevel > previousLevel ? newLevel : undefined,
                    newTitle: newLevel > previousLevel ? RANK_TITLES[newLevel] : undefined,
                    medallionUnlocked: newTier !== previousTier ? newTier : undefined,
                };

                // Update user state
                userState.level = newLevel;
                userState.currentTier = newTier;
                userState.title = RANK_TITLES[newLevel] || userState.title;

                // Unlock medallion if threshold reached
                if (newTier !== previousTier && !userState.unlockedMedallions.includes(newTier)) {
                    userState.unlockedMedallions.push(newTier);
                }
                break;
            }

            case 'complete_quest': {
                userState.questsCompleted += 1;
                break;
            }

            case 'use_spark': {
                if (userState.sparkEnergy < sparkCost) {
                    return NextResponse.json(
                        { success: false, error: 'Not enough Spark Energy' },
                        { status: 400 }
                    );
                }
                userState.sparkEnergy -= sparkCost;
                break;
            }

            case 'restore_spark': {
                userState.sparkEnergy = Math.min(
                    userState.sparkEnergy + 10,
                    userState.maxSparkEnergy
                );
                break;
            }

            case 'update_streak': {
                userState.streak += 1;
                break;
            }

            case 'reset_streak': {
                userState.streak = 0;
                break;
            }

            default:
                return NextResponse.json(
                    { success: false, error: 'Unknown action' },
                    { status: 400 }
                );
        }

        return NextResponse.json({
            success: true,
            data: {
                user: userState,
                progressUpdate,
            },
        });
    } catch (error) {
        console.error('Error updating progress:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Helper functions
function getStreakMultiplier(streak: number): number {
    if (streak >= 100) return 2.5;
    if (streak >= 30) return 2.0;
    if (streak >= 14) return 1.5;
    if (streak >= 7) return 1.25;
    if (streak >= 3) return 1.1;
    return 1.0;
}

function getCurrentLevelXp(level: number): number {
    const levels = [0, 500, 1500, 3000, 5000, 8000, 12000, 17000, 23000, 30000, 40000, 52000, 65000, 80000, 100000, 125000];
    return levels[level - 1] || 0;
}

function getNextLevelXp(level: number): number {
    const levels = [0, 500, 1500, 3000, 5000, 8000, 12000, 17000, 23000, 30000, 40000, 52000, 65000, 80000, 100000, 125000];
    return levels[level] || levels[levels.length - 1];
}
