'use client';

// ============================================
// QUEST DASHBOARD COMPONENT
// User XP, Rank, Spark Energy, and Stats
// ============================================

import { motion } from 'framer-motion';
import {
    Zap,
    Flame,
    Trophy,
    Target,
    TrendingUp,
    Star,
    Award
} from 'lucide-react';
import { cn, formatXP, calculateLevelProgress, getTierColor } from '@/lib/utils';
import { UserProfile } from '@/types';

interface QuestDashboardProps {
    user: UserProfile;
    nextLevelXp: number;
}

export function QuestDashboard({ user, nextLevelXp }: QuestDashboardProps) {
    const levelProgress = calculateLevelProgress(user.xp);
    const tierColor = getTierColor(user.currentTier);

    return (
        <div className="glass-card rounded-2xl p-6 space-y-6">
            {/* Header: Avatar & Rank */}
            <div className="flex items-center gap-4">
                {/* Avatar */}
                <motion.div
                    className="relative"
                    whileHover={{ scale: 1.05 }}
                >
                    <div
                        className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold border-4"
                        style={{
                            borderColor: tierColor,
                            background: `linear-gradient(135deg, ${tierColor}22 0%, ${tierColor}44 100%)`,
                        }}
                    >
                        {user.username.charAt(0).toUpperCase()}
                    </div>
                    {/* Level Badge */}
                    <div
                        className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 border-lakehouse-bg"
                        style={{ backgroundColor: tierColor, color: '#0a0e1a' }}
                    >
                        {user.level}
                    </div>
                </motion.div>

                {/* User Info */}
                <div className="flex-1">
                    <h2 className="text-2xl font-bold text-white">{user.username}</h2>
                    <div className="flex items-center gap-2 mt-1">
                        <Award className="w-4 h-4" style={{ color: tierColor }} />
                        <span className="font-medium" style={{ color: tierColor }}>
                            {user.title}
                        </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                        <span className="flex items-center gap-1">
                            <Trophy className="w-4 h-4 text-lakehouse-gold" />
                            {user.questsCompleted} Quests
                        </span>
                        <span className="flex items-center gap-1">
                            <Flame className="w-4 h-4 text-orange-500" />
                            {user.streak} Day Streak
                        </span>
                    </div>
                </div>
            </div>

            {/* XP Progress Bar */}
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">Level Progress</span>
                    <span className="text-sm font-medium" style={{ color: tierColor }}>
                        {formatXP(user.xp)} / {formatXP(nextLevelXp)} XP
                    </span>
                </div>
                <div className="relative h-4 bg-gray-800 rounded-full overflow-hidden">
                    <motion.div
                        className="absolute inset-y-0 left-0 rounded-full"
                        style={{
                            background: `linear-gradient(90deg, ${tierColor}, ${tierColor}cc)`,
                        }}
                        initial={{ width: 0 }}
                        animate={{ width: `${levelProgress}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                    />
                    {/* XP Particles */}
                    <div className="absolute inset-0 flex items-center justify-end pr-2">
                        <Star className="w-3 h-3 text-white animate-pulse" />
                    </div>
                </div>
                <p className="text-xs text-gray-500 text-center">
                    {Math.round(levelProgress)}% to Level {user.level + 1}
                </p>
            </div>

            {/* Spark Energy Bar */}
            <SparkEnergyBar
                current={user.sparkEnergy}
                max={user.maxSparkEnergy}
            />

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-3">
                <StatCard
                    icon={<TrendingUp className="w-5 h-5" />}
                    label="Total XP"
                    value={formatXP(user.totalXp)}
                    color="#ff6b35"
                />
                <StatCard
                    icon={<Target className="w-5 h-5" />}
                    label="Accuracy"
                    value="87%"
                    color="#00d4aa"
                />
                <StatCard
                    icon={<Flame className="w-5 h-5" />}
                    label="Multiplier"
                    value={getMultiplierDisplay(user.streak)}
                    color="#ffd700"
                />
            </div>

            {/* Streak Bonus Info */}
            {user.streak >= 7 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-orange-500/10 rounded-lg border border-orange-500/30"
                >
                    <Flame className="w-5 h-5 text-orange-500" />
                    <span className="text-sm text-orange-400">
                        🔥 {user.streak}-day streak! {getMultiplierDisplay(user.streak)} XP bonus active!
                    </span>
                </motion.div>
            )}
        </div>
    );
}

// Spark Energy Component
interface SparkEnergyBarProps {
    current: number;
    max: number;
}

function SparkEnergyBar({ current, max }: SparkEnergyBarProps) {
    const percentage = (current / max) * 100;

    return (
        <div className="space-y-2">
            <div className="flex justify-between items-center">
                <span className="flex items-center gap-2 text-sm text-gray-400">
                    <Zap className="w-4 h-4 text-lakehouse-spark" />
                    Spark Energy
                </span>
                <span className="text-sm font-medium text-lakehouse-spark">
                    {current} / {max}
                </span>
            </div>
            <div className="relative h-3 bg-gray-800 rounded-full overflow-hidden">
                <motion.div
                    className="absolute inset-y-0 left-0 rounded-full energy-bar"
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                />
            </div>
            <p className="text-xs text-gray-500 text-center">
                Consumed when starting quests • Regenerates over time
            </p>
        </div>
    );
}

// Stat Card Component
interface StatCardProps {
    icon: React.ReactNode;
    label: string;
    value: string;
    color: string;
}

function StatCard({ icon, label, value, color }: StatCardProps) {
    return (
        <motion.div
            whileHover={{ scale: 1.02 }}
            className="bg-gray-900/50 rounded-xl p-3 text-center border border-gray-700/50"
        >
            <div className="flex justify-center mb-1" style={{ color }}>
                {icon}
            </div>
            <div className="text-lg font-bold text-white">{value}</div>
            <div className="text-xs text-gray-500">{label}</div>
        </motion.div>
    );
}

// Helper function
function getMultiplierDisplay(streak: number): string {
    if (streak >= 100) return '2.5x';
    if (streak >= 30) return '2.0x';
    if (streak >= 14) return '1.5x';
    if (streak >= 7) return '1.25x';
    if (streak >= 3) return '1.1x';
    return '1.0x';
}

export default QuestDashboard;
