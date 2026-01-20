'use client';

// ============================================
// MEDALLION MAP COMPONENT
// Visual journey through Bronze → Silver → Gold → Platinum
// ============================================

import { motion } from 'framer-motion';
import { Lock, CheckCircle, Play, Sparkles } from 'lucide-react';
import { cn, getTierColor } from '@/lib/utils';
import { Medallion, Quest } from '@/types';

interface MedallionMapProps {
    medallions: Medallion[];
    onQuestSelect: (quest: Quest) => void;
    currentTier: string;
}

export function MedallionMap({ medallions, onQuestSelect, currentTier }: MedallionMapProps) {
    return (
        <div className="relative w-full py-8">
            {/* Connection Line */}
            <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-lakehouse-bronze via-lakehouse-silver via-lakehouse-gold to-lakehouse-diamond opacity-30 transform -translate-x-1/2" />

            <div className="space-y-12">
                {medallions.map((medallion, tierIndex) => (
                    <MedallionTierSection
                        key={medallion.tier}
                        medallion={medallion}
                        tierIndex={tierIndex}
                        onQuestSelect={onQuestSelect}
                        isCurrentTier={medallion.tier === currentTier}
                    />
                ))}
            </div>
        </div>
    );
}

interface MedallionTierSectionProps {
    medallion: Medallion;
    tierIndex: number;
    onQuestSelect: (quest: Quest) => void;
    isCurrentTier: boolean;
}

function MedallionTierSection({ medallion, tierIndex, onQuestSelect, isCurrentTier }: MedallionTierSectionProps) {
    const tierColor = getTierColor(medallion.tier);

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: tierIndex * 0.2, duration: 0.5 }}
            className="relative"
        >
            {/* Tier Header */}
            <div className="flex items-center justify-center mb-6">
                <motion.div
                    className={cn(
                        "relative flex items-center gap-4 px-6 py-3 rounded-full",
                        "glass-card",
                        medallion.unlocked ? medallion.glowClass : "opacity-60"
                    )}
                    whileHover={{ scale: 1.02 }}
                >
                    {/* Medallion Icon */}
                    <div
                        className={cn(
                            "w-16 h-16 rounded-full flex items-center justify-center text-3xl",
                            "border-2 shadow-lg",
                            medallion.unlocked ? "animate-float" : "grayscale"
                        )}
                        style={{
                            borderColor: tierColor,
                            background: `linear-gradient(135deg, ${tierColor}22 0%, ${tierColor}44 100%)`,
                        }}
                    >
                        {medallion.unlocked ? medallion.icon : <Lock className="w-8 h-8 text-gray-500" />}
                    </div>

                    <div className="text-left">
                        <h3
                            className="text-xl font-bold"
                            style={{ color: medallion.unlocked ? tierColor : '#6b7280' }}
                        >
                            {medallion.title}
                        </h3>
                        <p className="text-sm text-gray-400">{medallion.name}</p>
                        {isCurrentTier && (
                            <span className="inline-flex items-center gap-1 text-xs text-lakehouse-highlight mt-1">
                                <Sparkles className="w-3 h-3" /> Current Tier
                            </span>
                        )}
                    </div>

                    {/* Progress Indicator */}
                    {medallion.unlocked && (
                        <div className="ml-4 text-center">
                            <div className="text-2xl font-bold" style={{ color: tierColor }}>
                                {medallion.progress}%
                            </div>
                            <div className="text-xs text-gray-500">Complete</div>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Quest Nodes Grid */}
            <div className="flex justify-center gap-4 flex-wrap px-4">
                {medallion.quests.map((quest, questIndex) => (
                    <QuestNode
                        key={quest.id}
                        quest={quest}
                        questIndex={questIndex}
                        tierColor={tierColor}
                        onSelect={() => onQuestSelect(quest)}
                    />
                ))}
            </div>

            {/* Tier Description */}
            <p className="text-center text-sm text-gray-500 mt-4 max-w-md mx-auto">
                {medallion.description}
            </p>
        </motion.div>
    );
}

interface QuestNodeProps {
    quest: Quest;
    questIndex: number;
    tierColor: string;
    onSelect: () => void;
}

function QuestNode({ quest, questIndex, tierColor, onSelect }: QuestNodeProps) {
    const isLocked = quest.status === 'locked';
    const isCompleted = quest.status === 'completed';
    const isAvailable = quest.status === 'available';
    const isInProgress = quest.status === 'in_progress';

    const getStatusIcon = () => {
        if (isCompleted) return <CheckCircle className="w-5 h-5 text-green-400" />;
        if (isLocked) return <Lock className="w-5 h-5 text-gray-500" />;
        if (isInProgress) return <Play className="w-5 h-5 text-lakehouse-highlight fill-current" />;
        return <Play className="w-5 h-5 text-white" />;
    };

    return (
        <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: questIndex * 0.1 }}
            whileHover={!isLocked ? { scale: 1.05, y: -5 } : undefined}
            whileTap={!isLocked ? { scale: 0.98 } : undefined}
            onClick={!isLocked ? onSelect : undefined}
            disabled={isLocked}
            className={cn(
                "relative group",
                "w-40 p-4 rounded-xl",
                "border transition-all duration-300",
                "flex flex-col items-center gap-2",
                isLocked
                    ? "bg-gray-900/50 border-gray-700 cursor-not-allowed opacity-50"
                    : "glass-card border-opacity-50 cursor-pointer hover:border-opacity-100",
                isCompleted && "border-green-500/50",
                isInProgress && "border-lakehouse-highlight animate-pulse-glow",
                isAvailable && "border-gray-600 hover:border-lakehouse-highlight"
            )}
            style={{
                borderColor: isCompleted ? '#22c55e' : isLocked ? undefined : tierColor,
            }}
        >
            {/* Status Badge */}
            <div
                className={cn(
                    "absolute -top-2 -right-2 w-8 h-8 rounded-full",
                    "flex items-center justify-center",
                    "border-2 bg-lakehouse-bg",
                    isCompleted && "border-green-500",
                    isInProgress && "border-lakehouse-highlight",
                    isAvailable && "border-gray-600",
                    isLocked && "border-gray-700"
                )}
            >
                {getStatusIcon()}
            </div>

            {/* Quest Icon */}
            <div
                className={cn(
                    "w-12 h-12 rounded-lg flex items-center justify-center text-2xl",
                    isLocked ? "bg-gray-800" : "bg-gradient-to-br"
                )}
                style={{
                    background: isLocked ? undefined : `linear-gradient(135deg, ${tierColor}33 0%, ${tierColor}66 100%)`,
                }}
            >
                {quest.tier === 'bronze' && '⚡'}
                {quest.tier === 'silver' && '🔮'}
                {quest.tier === 'gold' && '🤖'}
                {quest.tier === 'platinum' && '🏰'}
            </div>

            {/* Quest Info */}
            <div className="text-center">
                <h4 className={cn(
                    "font-semibold text-sm leading-tight",
                    isLocked ? "text-gray-500" : "text-white"
                )}>
                    {quest.name}
                </h4>
                <p className="text-xs text-gray-500 mt-1">{quest.category}</p>
            </div>

            {/* XP Reward */}
            <div
                className={cn(
                    "text-xs font-medium px-2 py-1 rounded-full",
                    isLocked ? "bg-gray-800 text-gray-500" : "bg-black/30"
                )}
                style={{ color: isLocked ? undefined : tierColor }}
            >
                +{quest.xpReward} XP
            </div>

            {/* Hover Tooltip */}
            {!isLocked && (
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    <div className="bg-black/90 text-white text-xs p-2 rounded-lg shadow-lg max-w-48 tooltip-content">
                        <p className="font-semibold mb-1">{quest.technicalSkill}</p>
                        <p className="text-gray-400">{quest.estimatedTime}</p>
                    </div>
                </div>
            )}
        </motion.button>
    );
}

export default MedallionMap;
