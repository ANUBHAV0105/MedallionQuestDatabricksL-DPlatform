'use client';

// ============================================
// LEADERBOARD COMPONENT
// User rankings and competitive features
// ============================================

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Trophy,
    Medal,
    Crown,
    User,
    Flame,
    Zap,
    Target,
    TrendingUp,
    Star,
    ChevronRight,
    X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import * as api from '@/lib/api';

interface LeaderboardEntry {
    rank: number;
    user_id: number;
    username: string;
    avatar_url?: string;
    title?: string;
    level: number;
    xp?: number;
    total_xp?: number;
    quests_completed?: number;
    streak?: number;
    tier?: string;
    value?: number;
    category?: string;
}

interface LeaderboardProps {
    isOpen: boolean;
    onClose: () => void;
}

type LeaderboardCategory = 'xp' | 'quests' | 'streak';

const categoryConfig = {
    xp: { label: 'Total XP', icon: Zap, color: 'text-lakehouse-highlight' },
    quests: { label: 'Quests', icon: Target, color: 'text-green-400' },
    streak: { label: 'Streak', icon: Flame, color: 'text-red-400' },
};

export function LeaderboardModal({ isOpen, onClose }: LeaderboardProps) {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [myRank, setMyRank] = useState<{ rank: number; percentile: number } | null>(null);
    const [category, setCategory] = useState<LeaderboardCategory>('xp');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isOpen) return;

        async function fetchData() {
            setLoading(true);
            try {
                // Seed demo users first (only affects if not already seeded)
                await api.seedDemoUsers().catch(() => { });

                // Fetch leaderboard
                const [leaderboardRes, myRankRes] = await Promise.all([
                    api.getLeaderboard(10, category) as Promise<any>,
                    api.getMyRank() as Promise<any>,
                ]);

                if (leaderboardRes.success) {
                    setLeaderboard(leaderboardRes.leaderboard);
                }
                if (myRankRes.success) {
                    setMyRank({ rank: myRankRes.rank, percentile: myRankRes.percentile || 0 });
                }
            } catch (error) {
                console.error('Failed to fetch leaderboard:', error);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, [isOpen, category]);

    if (!isOpen) return null;

    const getRankIcon = (rank: number) => {
        if (rank === 1) return <Crown className="w-5 h-5 text-yellow-400" />;
        if (rank === 2) return <Medal className="w-5 h-5 text-gray-300" />;
        if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
        return <span className="text-gray-500 font-bold">#{rank}</span>;
    };

    const getTierColor = (tier?: string) => {
        const colors: Record<string, string> = {
            bronze: 'from-amber-700 to-amber-900',
            silver: 'from-gray-400 to-gray-600',
            gold: 'from-yellow-400 to-yellow-600',
            platinum: 'from-purple-400 to-purple-600',
        };
        return colors[tier || 'bronze'] || colors.bronze;
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="w-full max-w-2xl max-h-[85vh] overflow-hidden rounded-2xl glass-card border border-gray-700"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700 bg-gradient-to-r from-yellow-900/20 to-purple-900/20">
                    <div className="flex items-center gap-3">
                        <Trophy className="w-6 h-6 text-yellow-400" />
                        <h2 className="text-xl font-bold text-white">Leaderboard</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-400" />
                    </button>
                </div>

                {/* Category Tabs */}
                <div className="flex gap-2 px-6 py-3 border-b border-gray-700">
                    {(Object.keys(categoryConfig) as LeaderboardCategory[]).map((cat) => {
                        const config = categoryConfig[cat];
                        const Icon = config.icon;
                        return (
                            <button
                                key={cat}
                                onClick={() => setCategory(cat)}
                                className={cn(
                                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                                    category === cat
                                        ? "bg-gray-700 text-white"
                                        : "text-gray-400 hover:text-white hover:bg-gray-800"
                                )}
                            >
                                <Icon className={cn("w-4 h-4", config.color)} />
                                {config.label}
                            </button>
                        );
                    })}
                </div>

                {/* Your Rank Banner */}
                {myRank && (
                    <div className="mx-6 mt-4 p-3 rounded-lg bg-gradient-to-r from-lakehouse-highlight/20 to-purple-900/20 border border-lakehouse-highlight/30">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-lakehouse-highlight" />
                                <span className="text-sm text-gray-300">Your Rank</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className="text-lg font-bold text-white">#{myRank.rank}</span>
                                <span className="text-sm text-gray-400">
                                    Top {myRank.percentile}%
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Leaderboard List */}
                <div className="px-6 py-4 overflow-y-auto max-h-[50vh]">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="w-8 h-8 border-2 border-lakehouse-highlight border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : leaderboard.length === 0 ? (
                        <div className="text-center py-12 text-gray-400">
                            No rankings yet. Be the first!
                        </div>
                    ) : (
                        <div className="space-y-2">
                            {leaderboard.map((entry, index) => (
                                <motion.div
                                    key={entry.user_id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    className={cn(
                                        "flex items-center gap-4 p-3 rounded-xl transition-all",
                                        entry.rank <= 3
                                            ? `bg-gradient-to-r ${getTierColor(entry.tier)} bg-opacity-20`
                                            : "bg-gray-800/50 hover:bg-gray-800"
                                    )}
                                >
                                    {/* Rank */}
                                    <div className="w-10 flex justify-center">
                                        {getRankIcon(entry.rank)}
                                    </div>

                                    {/* Avatar */}
                                    <div className={cn(
                                        "w-10 h-10 rounded-full flex items-center justify-center",
                                        `bg-gradient-to-br ${getTierColor(entry.tier)}`
                                    )}>
                                        <span className="text-white font-bold text-sm">
                                            {entry.username.charAt(0).toUpperCase()}
                                        </span>
                                    </div>

                                    {/* User Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="font-semibold text-white truncate">
                                            {entry.username}
                                        </div>
                                        <div className="text-xs text-gray-400 flex items-center gap-2">
                                            <span>Level {entry.level}</span>
                                            {entry.title && (
                                                <>
                                                    <span>•</span>
                                                    <span>{entry.title}</span>
                                                </>
                                            )}
                                        </div>
                                    </div>

                                    {/* Stats */}
                                    <div className="text-right">
                                        <div className={cn(
                                            "font-bold",
                                            categoryConfig[category].color
                                        )}>
                                            {category === 'xp' && `${((entry.total_xp || entry.value || 0) / 1000).toFixed(1)}K`}
                                            {category === 'quests' && (entry.quests_completed || entry.value || 0)}
                                            {category === 'streak' && `${entry.streak || entry.value || 0} days`}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {categoryConfig[category].label}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-700 bg-gray-900/50">
                    <p className="text-xs text-gray-500 text-center">
                        Rankings updated in real-time • Complete quests to climb the leaderboard
                    </p>
                </div>
            </motion.div>
        </motion.div>
    );
}

export default LeaderboardModal;
