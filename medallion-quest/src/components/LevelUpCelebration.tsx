'use client';

// ============================================
// LEVEL UP CELEBRATION COMPONENT
// Animated celebration for quest completion
// ============================================

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Trophy, Star, Zap } from 'lucide-react';
import { cn, getTierColor } from '@/lib/utils';

interface LevelUpCelebrationProps {
    show: boolean;
    xpEarned: number;
    newLevel?: number;
    newTitle?: string;
    medallionUnlocked?: string;
    onComplete: () => void;
}

export function LevelUpCelebration({
    show,
    xpEarned,
    newLevel,
    newTitle,
    medallionUnlocked,
    onComplete,
}: LevelUpCelebrationProps) {
    const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

    useEffect(() => {
        if (show) {
            // Generate random particles
            const newParticles = Array.from({ length: 30 }, (_, i) => ({
                id: i,
                x: Math.random() * 100,
                y: Math.random() * 100,
                delay: Math.random() * 0.5,
            }));
            setParticles(newParticles);

            // Auto-dismiss after animation
            const timer = setTimeout(onComplete, 4000);
            return () => clearTimeout(timer);
        }
    }, [show, onComplete]);

    const tierColor = medallionUnlocked ? getTierColor(medallionUnlocked) : '#ff6b35';

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
                    onClick={onComplete}
                >
                    {/* Particle Effects */}
                    {particles.map((particle) => (
                        <motion.div
                            key={particle.id}
                            className="absolute text-2xl"
                            initial={{
                                x: '50%',
                                y: '50%',
                                scale: 0,
                                opacity: 1,
                            }}
                            animate={{
                                x: `${particle.x}%`,
                                y: `${particle.y}%`,
                                scale: [0, 1.5, 0],
                                opacity: [1, 1, 0],
                            }}
                            transition={{
                                duration: 1.5,
                                delay: particle.delay,
                                ease: 'easeOut',
                            }}
                        >
                            {['✨', '⭐', '🌟', '💫', '⚡'][Math.floor(Math.random() * 5)]}
                        </motion.div>
                    ))}

                    {/* Main Content */}
                    <motion.div
                        initial={{ scale: 0, rotate: -10 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 10 }}
                        transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                        className="relative text-center"
                    >
                        {/* Glow Effect */}
                        <motion.div
                            className="absolute inset-0 rounded-full blur-3xl"
                            style={{ backgroundColor: tierColor }}
                            animate={{
                                scale: [1, 1.5, 1],
                                opacity: [0.3, 0.6, 0.3],
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: 'easeInOut',
                            }}
                        />

                        {/* Content Card */}
                        <div className="relative glass-card rounded-3xl p-12 border-2" style={{ borderColor: tierColor }}>
                            {/* Icon */}
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 1.5, repeat: Infinity }}
                                className="mb-6"
                            >
                                {medallionUnlocked ? (
                                    <div
                                        className="w-24 h-24 mx-auto rounded-full flex items-center justify-center text-5xl"
                                        style={{
                                            background: `linear-gradient(135deg, ${tierColor}33, ${tierColor}66)`,
                                            boxShadow: `0 0 40px ${tierColor}66`,
                                        }}
                                    >
                                        {medallionUnlocked === 'bronze' && '🥉'}
                                        {medallionUnlocked === 'silver' && '🥈'}
                                        {medallionUnlocked === 'gold' && '🥇'}
                                        {medallionUnlocked === 'platinum' && '💎'}
                                    </div>
                                ) : newLevel ? (
                                    <div className="w-24 h-24 mx-auto rounded-full flex items-center justify-center bg-gradient-to-br from-lakehouse-highlight to-orange-600">
                                        <Trophy className="w-12 h-12 text-white" />
                                    </div>
                                ) : (
                                    <div className="w-20 h-20 mx-auto rounded-full flex items-center justify-center bg-gradient-to-br from-green-500 to-emerald-600">
                                        <Sparkles className="w-10 h-10 text-white" />
                                    </div>
                                )}
                            </motion.div>

                            {/* Title */}
                            <motion.h2
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="text-4xl font-bold text-white mb-2"
                            >
                                {medallionUnlocked
                                    ? `${medallionUnlocked.charAt(0).toUpperCase() + medallionUnlocked.slice(1)} Medallion Unlocked!`
                                    : newLevel
                                        ? 'Level Up!'
                                        : 'Quest Complete!'}
                            </motion.h2>

                            {/* Subtitle */}
                            {newTitle && (
                                <motion.p
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    className="text-xl mb-4"
                                    style={{ color: tierColor }}
                                >
                                    You are now: {newTitle}
                                </motion.p>
                            )}

                            {/* XP Display */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.5 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.7, type: 'spring' }}
                                className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-black/30"
                            >
                                <Zap className="w-6 h-6 text-lakehouse-spark" />
                                <span className="text-3xl font-bold text-white">+{xpEarned} XP</span>
                            </motion.div>

                            {/* Click to Continue */}
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 1.5 }}
                                className="mt-8 text-gray-400 text-sm"
                            >
                                Click anywhere to continue
                            </motion.p>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default LevelUpCelebration;
