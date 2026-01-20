'use client';

// ============================================
// DAILY CHALLENGE COMPONENT
// Special daily quest with bonus XP rewards
// ============================================

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Calendar,
    Clock,
    Zap,
    Trophy,
    Star,
    Play,
    CheckCircle,
    Gift,
    Flame,
    Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import * as api from '@/lib/api';

interface DailyChallenge {
    id: number;
    date: string;
    title: string;
    description: string;
    challenge_type: string;
    difficulty: string;
    xp_reward: number;
    bonus_multiplier: number;
    expires_at: string;
    quest: {
        id: string;
        name: string;
        technical_skill: string;
        tier: string;
    } | null;
}

interface DailyChallengeCardProps {
    onStartChallenge?: (challenge: DailyChallenge) => void;
}

export function DailyChallengeCard({ onStartChallenge }: DailyChallengeCardProps) {
    const [challenge, setChallenge] = useState<DailyChallenge | null>(null);
    const [userStatus, setUserStatus] = useState<{
        completed: boolean;
        available: boolean;
        score?: number;
        xp_earned?: number;
    }>({ completed: false, available: false });
    const [loading, setLoading] = useState(true);
    const [timeRemaining, setTimeRemaining] = useState<string>('');

    // Fetch today's challenge
    useEffect(() => {
        async function fetchChallenge() {
            try {
                const response = await api.getDailyChallenge() as any;
                if (response.success) {
                    setChallenge(response.challenge);
                    setUserStatus(response.user_status);
                }
            } catch (error) {
                console.error('Failed to fetch daily challenge:', error);
            } finally {
                setLoading(false);
            }
        }

        fetchChallenge();
    }, []);

    // Update countdown timer
    useEffect(() => {
        if (!challenge?.expires_at) return;

        const updateTimer = () => {
            const now = new Date();
            const expires = new Date(challenge.expires_at);
            const diff = expires.getTime() - now.getTime();

            if (diff <= 0) {
                setTimeRemaining('Expired');
                return;
            }

            const hours = Math.floor(diff / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            setTimeRemaining(`${hours}h ${minutes}m`);
        };

        updateTimer();
        const interval = setInterval(updateTimer, 60000);
        return () => clearInterval(interval);
    }, [challenge]);

    const handleStart = useCallback(async () => {
        if (!challenge) return;

        try {
            await api.startDailyChallenge();
            if (onStartChallenge) {
                onStartChallenge(challenge);
            }
        } catch (error) {
            console.error('Failed to start daily challenge:', error);
        }
    }, [challenge, onStartChallenge]);

    if (loading) {
        return (
            <div className="glass-card rounded-xl p-4 animate-pulse">
                <div className="h-6 bg-gray-700 rounded w-1/2 mb-3" />
                <div className="h-4 bg-gray-700 rounded w-3/4" />
            </div>
        );
    }

    if (!challenge) {
        return null;
    }

    const isCompleted = userStatus.completed;
    const difficultyColors = {
        easy: 'text-green-400 bg-green-900/30',
        medium: 'text-yellow-400 bg-yellow-900/30',
        hard: 'text-red-400 bg-red-900/30',
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                "glass-card rounded-xl p-4 border-2 relative overflow-hidden",
                isCompleted
                    ? "border-green-500/50 bg-green-900/10"
                    : "border-lakehouse-highlight/50 bg-gradient-to-r from-lakehouse-highlight/10 to-purple-900/10"
            )}
        >
            {/* Background glow effect */}
            {!isCompleted && (
                <div className="absolute inset-0 bg-gradient-to-r from-lakehouse-highlight/5 via-purple-500/5 to-lakehouse-highlight/5 animate-pulse" />
            )}

            {/* Header */}
            <div className="relative flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "w-10 h-10 rounded-lg flex items-center justify-center",
                        isCompleted ? "bg-green-500/20" : "bg-lakehouse-highlight/20"
                    )}>
                        {isCompleted ? (
                            <CheckCircle className="w-5 h-5 text-green-400" />
                        ) : (
                            <Calendar className="w-5 h-5 text-lakehouse-highlight" />
                        )}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-bold text-white">{challenge.title}</h3>
                            <span className={cn(
                                "text-xs px-2 py-0.5 rounded-full font-medium",
                                difficultyColors[challenge.difficulty as keyof typeof difficultyColors]
                                || difficultyColors.medium
                            )}>
                                {challenge.difficulty}
                            </span>
                        </div>
                        <p className="text-xs text-gray-400">Daily Challenge</p>
                    </div>
                </div>

                {/* Timer */}
                {!isCompleted && (
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock className="w-3 h-3" />
                        <span>{timeRemaining}</span>
                    </div>
                )}
            </div>

            {/* Description */}
            <p className="text-sm text-gray-300 mb-3 relative">
                {challenge.description}
            </p>

            {/* Quest info */}
            {challenge.quest && (
                <div className="text-xs text-gray-400 mb-3 flex items-center gap-2">
                    <span className="capitalize">{challenge.quest.tier}</span>
                    <span>•</span>
                    <span>{challenge.quest.name}</span>
                </div>
            )}

            {/* Rewards */}
            <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-lakehouse-highlight" />
                    <span className="text-sm font-bold text-lakehouse-highlight">
                        +{challenge.xp_reward} XP
                    </span>
                </div>
                <div className="flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-red-400" />
                    <span className="text-sm font-bold text-red-400">
                        {challenge.bonus_multiplier}x Bonus
                    </span>
                </div>
            </div>

            {/* Action Button or Status */}
            {isCompleted ? (
                <div className="flex items-center justify-between p-3 bg-green-900/20 rounded-lg border border-green-500/30">
                    <div className="flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-yellow-400" />
                        <span className="text-green-400 font-medium">Completed!</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-400" />
                        <span className="text-white font-bold">{userStatus.score}%</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-lakehouse-highlight font-bold">
                            +{userStatus.xp_earned} XP
                        </span>
                    </div>
                </div>
            ) : (
                <button
                    onClick={handleStart}
                    className={cn(
                        "w-full py-3 rounded-lg font-semibold",
                        "bg-gradient-to-r from-lakehouse-highlight to-orange-500",
                        "text-white hover:from-lakehouse-highlight/90 hover:to-orange-500/90",
                        "transition-all transform hover:scale-[1.02]",
                        "flex items-center justify-center gap-2",
                        "shadow-lg shadow-lakehouse-highlight/20",
                        "btn-cyber"
                    )}
                >
                    <Play className="w-4 h-4" />
                    Start Daily Challenge
                    <Sparkles className="w-4 h-4" />
                </button>
            )}

            {/* Decorative elements */}
            {!isCompleted && (
                <>
                    <div className="absolute top-0 right-0 w-24 h-24 bg-lakehouse-highlight/10 rounded-full blur-2xl" />
                    <div className="absolute bottom-0 left-0 w-16 h-16 bg-purple-500/10 rounded-full blur-xl" />
                </>
            )}
        </motion.div>
    );
}

export default DailyChallengeCard;
