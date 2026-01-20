// ============================================
// API: POST /api/validate
// Code validation engine for quest submissions
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { quests, validationPatterns } from '@/lib/data';
import { ValidationResult } from '@/types';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { questId, code } = body;

        if (!questId || !code) {
            return NextResponse.json(
                { success: false, error: 'Missing questId or code' },
                { status: 400 }
            );
        }

        // Find the quest
        const quest = quests.find(q => q.id === questId);
        if (!quest) {
            return NextResponse.json(
                { success: false, error: 'Quest not found' },
                { status: 404 }
            );
        }

        // Get validation patterns for this quest
        const patterns = validationPatterns[questId] || [];

        // Check each pattern
        const matchResults = patterns.map((pattern, index) => ({
            patternIndex: index,
            matched: pattern.test(code),
            hint: quest.validationHints[index] || 'Check your syntax',
        }));

        const matchedCount = matchResults.filter(r => r.matched).length;
        const totalPatterns = patterns.length;
        const successThreshold = 0.7; // 70% match required
        const isSuccess = totalPatterns === 0 || (matchedCount / totalPatterns) >= successThreshold;

        // Calculate score (0-100)
        const score = totalPatterns === 0 ? 100 : Math.round((matchedCount / totalPatterns) * 100);

        // Build validation result
        const result: ValidationResult = {
            success: isSuccess,
            message: isSuccess
                ? getSuccessMessage(score)
                : getFailureMessage(score),
            score,
            hints: isSuccess
                ? []
                : matchResults.filter(r => !r.matched).map(r => r.hint),
            xpEarned: isSuccess ? Math.floor(quest.xpReward * (score / 100)) : 0,
            errors: getCodeErrors(code, quest.tier),
        };

        // Add encouraging feedback
        if (isSuccess) {
            result.message += ` You've earned ${result.xpEarned} XP! 🎉`;
        }

        return NextResponse.json({
            success: true,
            data: result,
        });
    } catch (error) {
        console.error('Error validating code:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}

// Helper functions for messages
function getSuccessMessage(score: number): string {
    if (score === 100) {
        return '🏆 PERFECT! Your code is flawless, true Lakehouse mastery!';
    }
    if (score >= 90) {
        return '⭐ Excellent work! Your solution demonstrates deep understanding.';
    }
    if (score >= 80) {
        return '✨ Great job! Your code meets all the key requirements.';
    }
    return '✅ Quest completed! There\'s room for optimization, but you\'ve got the fundamentals.';
}

function getFailureMessage(score: number): string {
    if (score >= 50) {
        return '🔄 Almost there! You\'re on the right track, but some elements are missing.';
    }
    if (score >= 25) {
        return '💡 Good start! Review the hints below to improve your solution.';
    }
    return '📚 Keep learning! Check the quest objectives and try again.';
}

function getCodeErrors(code: string, tier: string): { line: number; message: string; severity: 'error' | 'warning' | 'info' }[] {
    const errors: { line: number; message: string; severity: 'error' | 'warning' | 'info' }[] = [];
    const lines = code.split('\n');

    lines.forEach((line, index) => {
        // Check for common issues
        if (line.includes('password') && !line.includes('#')) {
            errors.push({
                line: index + 1,
                message: 'Security: Avoid hardcoding passwords in your code',
                severity: 'error',
            });
        }

        if (line.includes('SELECT *') && tier !== 'bronze') {
            errors.push({
                line: index + 1,
                message: 'Performance: Avoid SELECT * in production code',
                severity: 'warning',
            });
        }

        if (line.includes('print(') && !line.includes('display(')) {
            errors.push({
                line: index + 1,
                message: 'Tip: Use display() instead of print() for better output in Databricks',
                severity: 'info',
            });
        }
    });

    return errors;
}
