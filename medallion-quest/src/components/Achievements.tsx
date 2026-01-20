'use client';

// ============================================
// ACHIEVEMENTS DISPLAY COMPONENT
// Showcase unlocked badges and progress
// ============================================

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Trophy,
    Star,
    Lock,
    Unlock,
    X,
    Sparkles,
    ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import * as api from '@/lib/api';

interface Achievement {
    achievement_id: string;
    name: string;
    description: string;
    icon: string;
    category: string;
    requirement_type: string;
    requirement_value: number;
    xp_reward: number;
    rarity: string;
    color: string;
    unlocked: boolean;
    progress: number;
    unlocked_at?: string;
}

interface AchievementsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const rarityConfig = {
    common: { label: 'Common', bgColor: 'bg-gray-700', borderColor: 'border-gray-500' },
    rare: { label: 'Rare', bgColor: 'bg-blue-900/50', borderColor: 'border-blue-500' },
    epic: { label: 'Epic', bgColor: 'bg-purple-900/50', borderColor: 'border-purple-500' },
    legendary: { label: 'Legendary', bgColor: 'bg-yellow-900/30', borderColor: 'border-yellow-500' },
};

const categoryLabels: Record<string, string> = {
    quest: 'Quest Progress',
    xp: 'XP Milestones',
    streak: 'Streak Records',
    medallion: 'Medallion Mastery',
    special: 'Special Feats',
    daily: 'Daily Challenges',
};

export function AchievementsModal({ isOpen, onClose }: AchievementsModalProps) {
    const [achievements, setAchievements] = useState<{
        unlocked: Achievement[];
        in_progress: Achievement[];
        total_unlocked: number;
        total_available: number;
    }>({ unlocked: [], in_progress: [], total_unlocked: 0, total_available: 0 });
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen) return;

        async function fetchAchievements() {
            setLoading(true);
            try {
                const response = await api.getMyAchievements() as any;
                if (response.success) {
                    setAchievements(response);
                }
            } catch (error) {
                console.error('Failed to fetch achievements:', error);
            } finally {
                setLoading(false);
            }
        }

        fetchAchievements();
    }, [isOpen]);

    if (!isOpen) return null;

    const allAchievements = [...achievements.unlocked, ...achievements.in_progress];
    const categories = Array.from(new Set(allAchievements.map(a => a.category)));

    const filteredAchievements = selectedCategory
        ? allAchievements.filter(a => a.category === selectedCategory)
        : allAchievements;

    const getRarityConfig = (rarity: string) => {
        return rarityConfig[rarity as keyof typeof rarityConfig] || rarityConfig.common;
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
                className="w-full max-w-3xl max-h-[85vh] overflow-hidden rounded-2xl glass-card border border-gray-700"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700 bg-gradient-to-r from-purple-900/20 to-yellow-900/20">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                            <Trophy className="w-5 h-5 text-yellow-400" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Achievements</h2>
                            <p className="text-sm text-gray-400">
                                {achievements.total_unlocked} / {achievements.total_available} unlocked
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        <X className="w-5 h-5 text-gray-400" />
                    </button>
                </div>

                {/* Category Filters */}
                <div className="flex gap-2 px-6 py-3 border-b border-gray-700 overflow-x-auto">
                    <button
                        onClick={() => setSelectedCategory(null)}
                        className={cn(
                            "px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                            !selectedCategory
                                ? "bg-lakehouse-highlight text-white"
                                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                        )}
                    >
                        All
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={cn(
                                "px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                                selectedCategory === cat
                                    ? "bg-lakehouse-highlight text-white"
                                    : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                            )}
                        >
                            {categoryLabels[cat] || cat}
                        </button>
                    ))}
                </div>

                {/* Achievement Grid */}
                <div className="px-6 py-4 overflow-y-auto max-h-[55vh]">
                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="w-8 h-8 border-2 border-lakehouse-highlight border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : filteredAchievements.length === 0 ? (
                        <div className="text-center py-12 text-gray-400">
                            No achievements yet. Start completing quests!
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {filteredAchievements.map((achievement, index) => {
                                const rarity = getRarityConfig(achievement.rarity);

                                return (
                                    <motion.div
                                        key={achievement.achievement_id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.03 }}
                                        className={cn(
                                            "relative p-4 rounded-xl border-2 transition-all",
                                            achievement.unlocked
                                                ? `${rarity.bgColor} ${rarity.borderColor}`
                                                : "bg-gray-800/50 border-gray-700 opacity-70"
                                        )}
                                    >
                                        <div className="flex items-start gap-3">
                                            {/* Icon */}
                                            <div className={cn(
                                                "w-12 h-12 rounded-lg flex items-center justify-center text-2xl",
                                                achievement.unlocked ? rarity.bgColor : "bg-gray-700"
                                            )}>
                                                {achievement.unlocked ? (
                                                    <span>{achievement.icon}</span>
                                                ) : (
                                                    <Lock className="w-5 h-5 text-gray-500" />
                                                )}
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <h3 className={cn(
                                                        "font-semibold truncate",
                                                        achievement.unlocked ? "text-white" : "text-gray-400"
                                                    )}>
                                                        {achievement.name}
                                                    </h3>
                                                    {achievement.unlocked && (
                                                        <Sparkles className="w-4 h-4 text-yellow-400 flex-shrink-0" />
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-400 line-clamp-2">
                                                    {achievement.description}
                                                </p>

                                                {/* Progress bar for locked achievements */}
                                                {!achievement.unlocked && (
                                                    <div className="mt-2">
                                                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                                                            <span>Progress</span>
                                                            <span>{achievement.progress}%</span>
                                                        </div>
                                                        <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full bg-lakehouse-highlight rounded-full transition-all"
                                                                style={{ width: `${achievement.progress}%` }}
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* XP Reward Badge */}
                                            <div className={cn(
                                                "flex-shrink-0 px-2 py-1 rounded text-xs font-bold",
                                                achievement.unlocked
                                                    ? "bg-yellow-500/20 text-yellow-400"
                                                    : "bg-gray-700 text-gray-500"
                                            )}>
                                                +{achievement.xp_reward} XP
                                            </div>
                                        </div>

                                        {/* Rarity Badge */}
                                        <div className={cn(
                                            "absolute top-2 right-2 px-2 py-0.5 rounded text-xs font-medium capitalize",
                                            rarity.bgColor,
                                            achievement.rarity === 'legendary' && "text-yellow-400",
                                            achievement.rarity === 'epic' && "text-purple-400",
                                            achievement.rarity === 'rare' && "text-blue-400",
                                            achievement.rarity === 'common' && "text-gray-400"
                                        )}>
                                            {achievement.rarity}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-700 bg-gray-900/50">
                    <p className="text-xs text-gray-500 text-center">
                        Complete quests and build streaks to unlock more achievements
                    </p>
                </div>
            </motion.div>
        </motion.div>
    );
}

export default AchievementsModal;
