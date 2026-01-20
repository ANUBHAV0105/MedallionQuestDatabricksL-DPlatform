'use client';

// ============================================
// CODE LAB COMPONENT
// Simulated IDE for code submission and validation
// ============================================

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Play,
    RotateCcw,
    Lightbulb,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Info,
    Sparkles,
    Terminal,
    FileCode,
    Loader2,
} from 'lucide-react';
import { cn, getTierColor } from '@/lib/utils';
import { Quest, ValidationResult } from '@/types';
import * as api from '@/lib/api';

interface CodeLabProps {
    quest: Quest;
    onComplete: (xpEarned: number) => void;
    onClose: () => void;
    useBackend?: boolean;
}

export function CodeLab({ quest, onComplete, onClose, useBackend = false }: CodeLabProps) {
    const [code, setCode] = useState(quest.codeTemplate || '');
    const [isValidating, setIsValidating] = useState(false);
    const [result, setResult] = useState<ValidationResult | null>(null);
    const [showHints, setShowHints] = useState(false);
    const [hintsUsed, setHintsUsed] = useState(0);

    const tierColor = getTierColor(quest.tier);

    const handleValidate = useCallback(async () => {
        setIsValidating(true);
        setResult(null);

        try {
            let data;

            if (useBackend) {
                // Use FastAPI backend
                const response = await api.validateCode({
                    quest_id: quest.id,
                    code: code,
                }) as any;

                data = {
                    success: true,
                    data: {
                        success: response.success,
                        message: response.message,
                        score: response.score,
                        hints: response.hints || [],
                        xpEarned: response.xp_earned,
                        errors: response.errors || [],
                    }
                };
            } else {
                // Use Next.js internal API
                const response = await fetch('/api/validate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ questId: quest.id, code }),
                });
                data = await response.json();
            }

            if (data.success) {
                setResult(data.data);

                // If quest completed, trigger celebration
                if (data.data.success) {
                    setTimeout(() => {
                        onComplete(data.data.xpEarned || 0);
                    }, 2000);
                }
            }
        } catch (error) {
            console.error('Validation error:', error);
            setResult({
                success: false,
                message: 'Connection error. Please try again.',
                score: 0,
                hints: [],
            });
        } finally {
            setIsValidating(false);
        }
    }, [code, quest.id, onComplete, useBackend]);


    const handleReset = () => {
        setCode(quest.codeTemplate || '');
        setResult(null);
    };

    const handleShowHint = () => {
        setShowHints(true);
        setHintsUsed(prev => Math.min(prev + 1, quest.validationHints.length));
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur"
        >
            <div className="w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-2xl glass-card border border-gray-700">
                {/* Header */}
                <div
                    className="flex items-center justify-between px-6 py-4 border-b border-gray-700"
                    style={{ background: `linear-gradient(90deg, ${tierColor}11, transparent)` }}
                >
                    <div className="flex items-center gap-4">
                        <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ background: `${tierColor}33` }}
                        >
                            <FileCode className="w-5 h-5" style={{ color: tierColor }} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">{quest.name}</h2>
                            <p className="text-sm text-gray-400">{quest.technicalSkill}</p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors"
                    >
                        Close
                    </button>
                </div>

                <div className="flex flex-col lg:flex-row h-[calc(90vh-80px)]">
                    {/* Left Panel: Code Editor */}
                    <div className="flex-1 flex flex-col border-r border-gray-700">
                        {/* Editor Header */}
                        <div className="flex items-center gap-2 px-4 py-2 bg-gray-900 border-b border-gray-700">
                            <Terminal className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-400">solution.py</span>
                            <div className="flex-1" />
                            <div className="flex gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-red-500" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                                <div className="w-3 h-3 rounded-full bg-green-500" />
                            </div>
                        </div>

                        {/* Code Editor */}
                        <div className="flex-1 relative">
                            <textarea
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                className={cn(
                                    "w-full h-full p-4 font-mono text-sm resize-none",
                                    "bg-[#0d1117] text-gray-300 border-none outline-none",
                                    "focus:ring-0"
                                )}
                                spellCheck={false}
                                placeholder="Write your Databricks code here..."
                                style={{
                                    tabSize: 2,
                                    lineHeight: 1.6,
                                }}
                            />
                            {/* Line Numbers Overlay Effect */}
                            <div className="absolute left-0 top-0 bottom-0 w-12 bg-gradient-to-r from-[#0d1117] to-transparent pointer-events-none" />
                        </div>

                        {/* Actions Bar */}
                        <div className="flex items-center gap-3 px-4 py-3 bg-gray-900 border-t border-gray-700">
                            <button
                                onClick={handleValidate}
                                disabled={isValidating}
                                className={cn(
                                    "flex items-center gap-2 px-4 py-2 rounded-lg font-medium",
                                    "bg-lakehouse-highlight hover:bg-lakehouse-highlight/80",
                                    "text-white transition-all btn-cyber",
                                    isValidating && "opacity-50 cursor-not-allowed"
                                )}
                            >
                                {isValidating ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Play className="w-4 h-4" />
                                )}
                                {isValidating ? 'Validating...' : 'Run Validation'}
                            </button>

                            <button
                                onClick={handleReset}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 transition-colors"
                            >
                                <RotateCcw className="w-4 h-4" />
                                Reset
                            </button>

                            <button
                                onClick={handleShowHint}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-900/50 hover:bg-purple-900/70 text-purple-300 transition-colors ml-auto"
                            >
                                <Lightbulb className="w-4 h-4" />
                                Hint ({hintsUsed}/{quest.validationHints.length})
                            </button>
                        </div>
                    </div>

                    {/* Right Panel: Quest Info & Results */}
                    <div className="w-full lg:w-96 flex flex-col bg-gray-900/50 overflow-y-auto">
                        {/* Quest Objectives */}
                        <div className="p-4 border-b border-gray-700">
                            <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                                <Sparkles className="w-4 h-4" style={{ color: tierColor }} />
                                Objectives
                            </h3>
                            <div className="space-y-2">
                                {quest.objectives.map((obj, index) => (
                                    <div
                                        key={obj.id}
                                        className="flex items-start gap-2 text-sm"
                                    >
                                        <div className={cn(
                                            "w-5 h-5 rounded-full flex items-center justify-center text-xs mt-0.5",
                                            obj.completed ? "bg-green-500/20 text-green-400" : "bg-gray-700 text-gray-400"
                                        )}>
                                            {obj.completed ? '✓' : index + 1}
                                        </div>
                                        <span className={obj.completed ? "text-gray-400 line-through" : "text-gray-300"}>
                                            {obj.description}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Boss Battle Description */}
                        {quest.bossDescription && (
                            <div className="p-4 border-b border-gray-700 bg-red-900/10">
                                <h3 className="font-semibold text-red-400 mb-2 flex items-center gap-2">
                                    👹 Boss Challenge
                                </h3>
                                <p className="text-sm text-gray-400">{quest.bossDescription}</p>
                            </div>
                        )}

                        {/* Hints Section */}
                        <AnimatePresence>
                            {showHints && hintsUsed > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="p-4 border-b border-gray-700 bg-purple-900/10"
                                >
                                    <h3 className="font-semibold text-purple-400 mb-2 flex items-center gap-2">
                                        <Lightbulb className="w-4 h-4" />
                                        Hints
                                    </h3>
                                    <div className="space-y-2">
                                        {quest.validationHints.slice(0, hintsUsed).map((hint, i) => (
                                            <p key={i} className="text-sm text-gray-400 pl-4 border-l-2 border-purple-500">
                                                {hint}
                                            </p>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Validation Result */}
                        <AnimatePresence>
                            {result && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={cn(
                                        "p-4 m-4 rounded-xl border",
                                        result.success
                                            ? "bg-green-900/20 border-green-500/50"
                                            : "bg-red-900/20 border-red-500/50"
                                    )}
                                >
                                    {/* Score */}
                                    <div className="flex items-center gap-3 mb-3">
                                        {result.success ? (
                                            <CheckCircle className="w-8 h-8 text-green-400" />
                                        ) : (
                                            <XCircle className="w-8 h-8 text-red-400" />
                                        )}
                                        <div>
                                            <div className={cn(
                                                "text-2xl font-bold",
                                                result.success ? "text-green-400" : "text-red-400"
                                            )}>
                                                {result.score}%
                                            </div>
                                            <div className="text-sm text-gray-400">Score</div>
                                        </div>
                                    </div>

                                    {/* Message */}
                                    <p className={cn(
                                        "text-sm mb-3",
                                        result.success ? "text-green-300" : "text-red-300"
                                    )}>
                                        {result.message}
                                    </p>

                                    {/* XP Earned */}
                                    {result.xpEarned && result.xpEarned > 0 && (
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            className="flex items-center justify-center gap-2 py-2 px-4 bg-lakehouse-highlight/20 rounded-lg text-lakehouse-highlight font-bold"
                                        >
                                            <Sparkles className="w-5 h-5" />
                                            +{result.xpEarned} XP Earned!
                                        </motion.div>
                                    )}

                                    {/* Hints from failed validation */}
                                    {!result.success && result.hints && result.hints.length > 0 && (
                                        <div className="mt-3 space-y-1">
                                            <p className="text-xs text-gray-500 uppercase tracking-wide">Suggestions:</p>
                                            {result.hints.map((hint, i) => (
                                                <p key={i} className="text-xs text-gray-400 flex items-start gap-1">
                                                    <Info className="w-3 h-3 mt-0.5 flex-shrink-0" />
                                                    {hint}
                                                </p>
                                            ))}
                                        </div>
                                    )}

                                    {/* Code Errors */}
                                    {result.errors && result.errors.length > 0 && (
                                        <div className="mt-3 space-y-1">
                                            <p className="text-xs text-gray-500 uppercase tracking-wide">Issues Found:</p>
                                            {result.errors.map((error, i) => (
                                                <p key={i} className={cn(
                                                    "text-xs flex items-start gap-1",
                                                    error.severity === 'error' && "text-red-400",
                                                    error.severity === 'warning' && "text-yellow-400",
                                                    error.severity === 'info' && "text-blue-400"
                                                )}>
                                                    {error.severity === 'error' && <XCircle className="w-3 h-3 mt-0.5" />}
                                                    {error.severity === 'warning' && <AlertTriangle className="w-3 h-3 mt-0.5" />}
                                                    {error.severity === 'info' && <Info className="w-3 h-3 mt-0.5" />}
                                                    Line {error.line}: {error.message}
                                                </p>
                                            ))}
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Quest Reward */}
                        <div className="mt-auto p-4 border-t border-gray-700">
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-400">Quest Reward</span>
                                <span className="font-bold" style={{ color: tierColor }}>
                                    +{quest.xpReward} XP
                                </span>
                            </div>
                            <div className="flex items-center justify-between mt-1">
                                <span className="text-sm text-gray-400">Spark Cost</span>
                                <span className="text-lakehouse-spark font-medium">
                                    ⚡ {quest.sparkCost}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

export default CodeLab;
