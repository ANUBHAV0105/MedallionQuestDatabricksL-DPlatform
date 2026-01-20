// ============================================
// API: GET /api/quests
// Fetch all quests with filtering options
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { quests, medallions } from '@/lib/data';
import { MedallionTier } from '@/types';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const tier = searchParams.get('tier') as MedallionTier | null;
        const status = searchParams.get('status');
        const questId = searchParams.get('id');

        // If specific quest ID requested
        if (questId) {
            const quest = quests.find(q => q.id === questId);
            if (!quest) {
                return NextResponse.json(
                    { success: false, error: 'Quest not found' },
                    { status: 404 }
                );
            }
            return NextResponse.json({ success: true, data: quest });
        }

        // Filter quests
        let filteredQuests = [...quests];

        if (tier) {
            filteredQuests = filteredQuests.filter(q => q.tier === tier);
        }

        if (status) {
            filteredQuests = filteredQuests.filter(q => q.status === status);
        }

        // Include medallion info for context
        const response = {
            success: true,
            data: {
                quests: filteredQuests,
                medallions: medallions.map(m => ({
                    tier: m.tier,
                    name: m.name,
                    title: m.title,
                    description: m.description,
                    requiredXp: m.requiredXp,
                    icon: m.icon,
                    color: m.color,
                    unlocked: m.unlocked,
                    progress: m.progress,
                    questCount: m.quests.length,
                })),
                stats: {
                    totalQuests: quests.length,
                    availableQuests: quests.filter(q => q.status === 'available').length,
                    completedQuests: quests.filter(q => q.status === 'completed').length,
                },
            },
        };

        return NextResponse.json(response);
    } catch (error) {
        console.error('Error fetching quests:', error);
        return NextResponse.json(
            { success: false, error: 'Internal server error' },
            { status: 500 }
        );
    }
}
