'use client';

// ============================================
// THE MEDALLION QUEST - Main Dashboard Page
// Connected to FastAPI Backend
// ============================================

import { useState, useCallback, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
    NavHeader,
    MedallionMap,
    QuestDashboard,
    CodeLab,
    LevelUpCelebration,
    DailyChallengeCard,
    LeaderboardModal,
    AchievementsModal,
} from '@/components';
import { Quest, UserProfile, MedallionTier, Medallion } from '@/types';
import { calculateLevel, getTierFromLevel } from '@/lib/utils';
import { RANK_TITLES } from '@/types';
import * as api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

// XP requirements for each level
const XP_LEVELS = [0, 500, 1500, 3000, 5000, 8000, 12000, 17000, 23000, 30000, 40000, 52000, 65000, 80000, 100000, 125000];

// Default user for initial render
const defaultUser: UserProfile = {
    id: 'loading',
    username: 'Loading...',
    title: 'Data Novice',
    currentTier: 'bronze',
    xp: 0,
    totalXp: 0,
    level: 1,
    sparkEnergy: 100,
    maxSparkEnergy: 100,
    streak: 0,
    questsCompleted: 0,
    achievements: [],
    unlockedMedallions: ['bronze'],
    createdAt: new Date(),
};

export default function HomePage() {
    // State
    const [user, setUser] = useState<UserProfile>(defaultUser);
    const [quests, setQuests] = useState<Quest[]>([]);
    const [medallions, setMedallions] = useState<Medallion[]>([]);
    const [selectedQuest, setSelectedQuest] = useState<Quest | null>(null);
    const [showCelebration, setShowCelebration] = useState(false);
    const [loading, setLoading] = useState(true);
    const [backendConnected, setBackendConnected] = useState(false);
    const [celebrationData, setCelebrationData] = useState<{
        xpEarned: number;
        newLevel?: number;
        newTitle?: string;
        medallionUnlocked?: string;
    }>({ xpEarned: 0 });
    const [questStates, setQuestStates] = useState<Record<string, Quest['status']>>({});
    const [showLeaderboard, setShowLeaderboard] = useState(false);
    const [showAchievements, setShowAchievements] = useState(false);

    // Auth context for logged-in user
    const { isAuthenticated, user: authUser, isLoading: authLoading } = useAuth();

    // Fetch data from FastAPI backend
    useEffect(() => {
        async function fetchData() {
            try {
                // Check if backend is available
                const health = await api.healthCheck() as { status: string };
                if (health.status === 'healthy') {
                    setBackendConnected(true);
                    console.log('✅ Connected to FastAPI backend');
                }

                // Fetch user profile
                const userResponse = await api.getUserProfile() as any;
                if (userResponse) {
                    setUser({
                        id: userResponse.id?.toString() || 'user_1',
                        username: userResponse.username,
                        avatarUrl: userResponse.avatar_url,
                        title: userResponse.title,
                        currentTier: userResponse.current_tier as MedallionTier,
                        xp: userResponse.xp,
                        totalXp: userResponse.total_xp,
                        level: userResponse.level,
                        sparkEnergy: userResponse.spark_energy,
                        maxSparkEnergy: userResponse.max_spark_energy,
                        streak: userResponse.streak,
                        questsCompleted: userResponse.quests_completed,
                        achievements: userResponse.achievements || [],
                        unlockedMedallions: userResponse.unlocked_medallions || ['bronze'],
                        createdAt: new Date(userResponse.created_at),
                    });
                }

                // Fetch quests
                const questsResponse = await api.getQuests() as any;
                if (questsResponse && questsResponse.quests) {
                    const mappedQuests = questsResponse.quests.map((q: any) => ({
                        id: q.id,
                        name: q.name,
                        description: q.description,
                        tier: q.tier as MedallionTier,
                        category: q.category,
                        difficulty: q.difficulty,
                        xpReward: q.xp_reward,
                        sparkCost: q.spark_cost,
                        estimatedTime: q.estimated_time,
                        status: q.status,
                        prerequisites: q.prerequisites || [],
                        objectives: q.objectives || [],
                        bossDescription: q.boss_description,
                        technicalSkill: q.technical_skill,
                        codeTemplate: q.code_template,
                        validationHints: q.validation_hints || [],
                    }));
                    setQuests(mappedQuests);

                    // Set initial quest states
                    const states: Record<string, Quest['status']> = {};
                    mappedQuests.forEach((q: Quest) => {
                        states[q.id] = q.status;
                    });
                    setQuestStates(states);
                }

                // Fetch medallions
                if (questsResponse && questsResponse.medallions) {
                    const mappedMedallions = questsResponse.medallions.map((m: any) => ({
                        tier: m.tier as MedallionTier,
                        name: m.name,
                        title: m.title,
                        description: m.description,
                        requiredXp: m.required_xp,
                        icon: m.icon,
                        color: m.color,
                        glowClass: `glow-${m.tier}`,
                        quests: [],
                        unlocked: m.unlocked,
                        progress: m.progress,
                    }));
                    setMedallions(mappedMedallions);
                }

            } catch (error) {
                console.warn('⚠️ Backend not available, using fallback mode:', error);
                setBackendConnected(false);
                // Import fallback data
                const { mockUser, medallions: fallbackMedallions, quests: fallbackQuests } = await import('@/lib/data');
                setUser(mockUser);
                setQuests(fallbackQuests);
                setMedallions(fallbackMedallions);

                // Set initial quest states
                const states: Record<string, Quest['status']> = {
                    'quest_bronze_001': 'available',
                    'quest_bronze_002': 'locked',
                    'quest_silver_001': 'locked',
                    'quest_silver_002': 'locked',
                    'quest_gold_001': 'locked',
                    'quest_gold_002': 'locked',
                    'quest_platinum_001': 'locked',
                };
                setQuestStates(states);
            } finally {
                setLoading(false);
            }
        }

        fetchData();
    }, []);

    // Create displayUser that prioritizes authenticated user data
    const displayUser: UserProfile = isAuthenticated && authUser ? {
        id: authUser.id.toString(),
        username: authUser.username,
        title: authUser.title,
        currentTier: (user.currentTier || 'bronze') as MedallionTier,
        xp: authUser.xp,
        totalXp: authUser.total_xp,
        level: authUser.level,
        sparkEnergy: authUser.spark_energy,
        maxSparkEnergy: authUser.max_spark_energy,
        streak: authUser.streak,
        questsCompleted: authUser.quests_completed,
        achievements: user.achievements || [],
        unlockedMedallions: user.unlockedMedallions || ['bronze'],
        createdAt: user.createdAt || new Date(),
    } : user;

    // Calculate next level XP
    const nextLevelXp = XP_LEVELS[displayUser.level] || XP_LEVELS[XP_LEVELS.length - 1];

    // Get updated quests with current states
    const updatedQuests = quests.map(q => ({
        ...q,
        status: questStates[q.id] || q.status,
    }));

    // Get updated medallions with quest states
    const updatedMedallions = medallions.map(m => ({
        ...m,
        quests: updatedQuests.filter(q => q.tier === m.tier),
        unlocked: user.unlockedMedallions.includes(m.tier),
        progress: calculateMedallionProgress(m.tier, questStates, quests),
    }));

    // Handle quest selection
    const handleQuestSelect = useCallback(async (quest: Quest) => {
        // Check if user has enough spark energy
        if (user.sparkEnergy < quest.sparkCost) {
            alert('Not enough Spark Energy! Wait for it to regenerate.');
            return;
        }

        // Use spark energy via backend
        if (backendConnected) {
            try {
                await api.updateProgress({
                    action: 'use_spark',
                    spark_cost: quest.sparkCost,
                });
            } catch (error) {
                console.error('Failed to update spark energy:', error);
            }
        }

        // Deduct spark energy locally
        setUser(prev => ({
            ...prev,
            sparkEnergy: prev.sparkEnergy - quest.sparkCost,
        }));

        // Mark quest as in progress
        setQuestStates(prev => ({
            ...prev,
            [quest.id]: 'in_progress',
        }));

        setSelectedQuest(quest);
    }, [user.sparkEnergy, backendConnected]);

    // Handle quest completion
    const handleQuestComplete = useCallback(async (xpEarned: number) => {
        if (!selectedQuest) return;

        const previousLevel = user.level;
        const previousTier = user.currentTier;

        // Update XP via backend
        if (backendConnected) {
            try {
                const result = await api.updateProgress({
                    action: 'add_xp',
                    xp_amount: xpEarned,
                }) as any;

                if (result && result.user) {
                    // Use backend response
                    setUser(prev => ({
                        ...prev,
                        xp: result.user.xp,
                        totalXp: result.user.total_xp,
                        level: result.user.level,
                        currentTier: result.user.current_tier,
                        title: result.user.title,
                        questsCompleted: result.user.quests_completed,
                        unlockedMedallions: result.user.unlocked_medallions,
                    }));
                }

                await api.updateProgress({ action: 'complete_quest' });
            } catch (error) {
                console.error('Failed to update progress:', error);
            }
        }

        // Calculate new XP and level locally as fallback
        const newXp = user.xp + xpEarned;
        const newLevel = calculateLevel(newXp);
        const newTier = getTierFromLevel(newLevel);
        const newTitle = RANK_TITLES[newLevel];

        // Update user state locally
        setUser(prev => ({
            ...prev,
            xp: newXp,
            totalXp: prev.totalXp + xpEarned,
            level: newLevel,
            currentTier: newTier,
            title: newTitle || prev.title,
            questsCompleted: prev.questsCompleted + 1,
            unlockedMedallions: newTier !== previousTier && !prev.unlockedMedallions.includes(newTier)
                ? [...prev.unlockedMedallions, newTier]
                : prev.unlockedMedallions,
        }));

        // Mark quest as completed and unlock next quest
        setQuestStates(prev => {
            const newStates = { ...prev, [selectedQuest.id]: 'completed' as const };

            // Find and unlock next quest
            const currentQuestIndex = quests.findIndex(q => q.id === selectedQuest.id);
            if (currentQuestIndex < quests.length - 1) {
                const nextQuest = quests[currentQuestIndex + 1];
                if (newStates[nextQuest.id] === 'locked') {
                    newStates[nextQuest.id] = 'available';
                }
            }

            return newStates;
        });

        // Close the code lab
        setSelectedQuest(null);

        // Show celebration
        setCelebrationData({
            xpEarned,
            newLevel: newLevel > previousLevel ? newLevel : undefined,
            newTitle: newLevel > previousLevel ? newTitle : undefined,
            medallionUnlocked: newTier !== previousTier ? newTier : undefined,
        });
        setShowCelebration(true);
    }, [selectedQuest, user, backendConnected, quests]);

    // Spark energy regeneration
    useEffect(() => {
        const interval = setInterval(async () => {
            if (backendConnected) {
                try {
                    await api.restoreSpark();
                } catch (error) {
                    // Silent fail
                }
            }
            setUser(prev => ({
                ...prev,
                sparkEnergy: Math.min(prev.sparkEnergy + 1, prev.maxSparkEnergy),
            }));
        }, 30000); // Regenerate 1 energy every 30 seconds

        return () => clearInterval(interval);
    }, [backendConnected]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-lakehouse-highlight border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-400">Loading Medallion Quest...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen">
            {/* Navigation */}
            <NavHeader user={displayUser} />

            {/* Backend Connection Status */}
            <div className={`text-center text-xs py-1 ${backendConnected ? 'bg-green-900/30 text-green-400' : 'bg-yellow-900/30 text-yellow-400'}`}>
                {backendConnected ? '✅ Connected to FastAPI Backend (localhost:8000)' : '⚠️ Running in offline mode (mock data)'}
            </div>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left: Quest Dashboard */}
                    <aside className="lg:w-80 flex-shrink-0">
                        <div className="sticky top-24">
                            <QuestDashboard user={displayUser} nextLevelXp={nextLevelXp} />

                            {/* Daily Challenge - New Feature! */}
                            <div className="mt-4">
                                <DailyChallengeCard
                                    onStartChallenge={(challenge) => {
                                        // Find the linked quest and open it
                                        if (challenge.quest) {
                                            const linkedQuest = quests.find(q => q.id === challenge.quest?.id);
                                            if (linkedQuest) {
                                                setSelectedQuest(linkedQuest);
                                            }
                                        }
                                    }}
                                />
                            </div>

                            {/* Quick Actions */}
                            <div className="mt-4 glass-card rounded-xl p-4">
                                <h3 className="font-semibold text-white mb-3">Quick Actions</h3>
                                <div className="space-y-2">
                                    <button className="w-full py-2 px-4 rounded-lg bg-purple-900/30 text-purple-300 hover:bg-purple-900/50 transition-colors text-sm font-medium">
                                        📚 Documentation
                                    </button>
                                    <button
                                        onClick={() => setShowLeaderboard(true)}
                                        className="w-full py-2 px-4 rounded-lg bg-yellow-900/30 text-yellow-300 hover:bg-yellow-900/50 transition-colors text-sm font-medium"
                                    >
                                        🏆 Leaderboard
                                    </button>
                                    <button
                                        onClick={() => setShowAchievements(true)}
                                        className="w-full py-2 px-4 rounded-lg bg-green-900/30 text-green-300 hover:bg-green-900/50 transition-colors text-sm font-medium"
                                    >
                                        🏅 Achievements
                                    </button>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Right: Medallion Map */}
                    <section className="flex-1">
                        <div className="mb-6">
                            <h2 className="text-3xl font-bold text-white mb-2">
                                Your Journey to <span className="text-lakehouse-highlight">Lakehouse Mastery</span>
                            </h2>
                            <p className="text-gray-400">
                                Complete quests to earn XP, unlock medallions, and become a Lakehouse Legend.
                            </p>
                        </div>

                        <MedallionMap
                            medallions={updatedMedallions}
                            onQuestSelect={handleQuestSelect}
                            currentTier={user.currentTier}
                        />
                    </section>
                </div>
            </main>

            {/* Code Lab Modal */}
            <AnimatePresence>
                {selectedQuest && (
                    <CodeLab
                        quest={selectedQuest}
                        onComplete={handleQuestComplete}
                        onClose={() => {
                            setSelectedQuest(null);
                            // Restore spark energy if quest not completed
                            setUser(prev => ({
                                ...prev,
                                sparkEnergy: Math.min(prev.sparkEnergy + selectedQuest.sparkCost, prev.maxSparkEnergy),
                            }));
                            // Reset quest status
                            setQuestStates(prev => ({
                                ...prev,
                                [selectedQuest.id]: 'available',
                            }));
                        }}
                        useBackend={backendConnected}
                    />
                )}
            </AnimatePresence>

            {/* Level Up Celebration */}
            <LevelUpCelebration
                show={showCelebration}
                xpEarned={celebrationData.xpEarned}
                newLevel={celebrationData.newLevel}
                newTitle={celebrationData.newTitle}
                medallionUnlocked={celebrationData.medallionUnlocked}
                onComplete={() => setShowCelebration(false)}
            />

            {/* Leaderboard Modal */}
            <LeaderboardModal
                isOpen={showLeaderboard}
                onClose={() => setShowLeaderboard(false)}
            />

            {/* Achievements Modal */}
            <AchievementsModal
                isOpen={showAchievements}
                onClose={() => setShowAchievements(false)}
            />
        </div>
    );
}

// Helper function to calculate medallion progress
function calculateMedallionProgress(tier: MedallionTier, questStates: Record<string, Quest['status']>, quests: Quest[]): number {
    const tierQuests = quests.filter(q => q.tier === tier);
    if (tierQuests.length === 0) return 0;

    const completed = tierQuests.filter(q => questStates[q.id] === 'completed').length;
    return Math.round((completed / tierQuests.length) * 100);
}
