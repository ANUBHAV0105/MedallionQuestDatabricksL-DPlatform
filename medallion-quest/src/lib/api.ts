/**
 * API Client for Medallion Quest Backend
 * Connects to FastAPI backend at http://localhost:8000
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Get auth token from localStorage
function getAuthToken(): string | null {
    if (typeof window !== 'undefined') {
        return localStorage.getItem('medallion_quest_token');
    }
    return null;
}

// Generic fetch wrapper with error handling and auth
async function fetchAPI<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = getAuthToken();

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> || {}),
    };

    // Add auth token if available
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(error.detail || `HTTP ${response.status}`);
    }

    return response.json();
}

// ============================================
// QUEST API
// ============================================

export interface QuestFilters {
    tier?: string;
    status?: string;
    userId?: number;
}

export async function getQuests(filters: QuestFilters = {}) {
    const params = new URLSearchParams();
    if (filters.tier) params.append('tier', filters.tier);
    if (filters.status) params.append('status', filters.status);
    if (filters.userId) params.append('user_id', filters.userId.toString());

    const query = params.toString() ? `?${params.toString()}` : '';
    return fetchAPI(`/api/quests${query}`);
}

export async function getQuest(questId: string) {
    return fetchAPI(`/api/quests/${questId}`);
}

export async function getMedallions(userId?: number) {
    const query = userId ? `?user_id=${userId}` : '';
    return fetchAPI(`/api/quests/medallions/all${query}`);
}

export async function getQuestCompletions() {
    return fetchAPI('/api/quests/completions');
}

export async function startQuest(questId: string) {
    return fetchAPI(`/api/quests/start/${questId}`, {
        method: 'POST',
    });
}


// ============================================
// USER API
// ============================================

export async function getUserProfile() {
    return fetchAPI('/api/user/profile');
}

export interface ProgressUpdate {
    action: 'add_xp' | 'complete_quest' | 'use_spark' | 'restore_spark' | 'update_streak' | 'reset_streak';
    xp_amount?: number;
    quest_id?: string;
    spark_cost?: number;
}

export async function updateProgress(update: ProgressUpdate) {
    return fetchAPI('/api/user/progress', {
        method: 'POST',
        body: JSON.stringify(update),
    });
}

export async function useSpark(cost: number) {
    return fetchAPI(`/api/user/spark/use?spark_cost=${cost}`, {
        method: 'POST',
    });
}

export async function restoreSpark() {
    return fetchAPI('/api/user/spark/restore', {
        method: 'POST',
    });
}

// ============================================
// VALIDATION API
// ============================================

export interface ValidationRequest {
    quest_id: string;
    code: string;
}

export async function validateCode(request: ValidationRequest) {
    return fetchAPI('/api/validate', {
        method: 'POST',
        body: JSON.stringify(request),
    });
}

// ============================================
// DAILY CHALLENGE API
// ============================================

export async function getDailyChallenge() {
    return fetchAPI('/api/daily/today');
}

export async function startDailyChallenge() {
    return fetchAPI('/api/daily/start', {
        method: 'POST',
    });
}

export interface DailyValidationRequest {
    code: string;
    time_taken_seconds?: number;
}

export async function validateDailyChallenge(request: DailyValidationRequest) {
    return fetchAPI('/api/daily/validate', {
        method: 'POST',
        body: JSON.stringify(request),
    });
}

export async function getDailyChallengeHistory(limit: number = 7) {
    return fetchAPI(`/api/daily/history?limit=${limit}`);
}

export async function getDailyChallengeStats() {
    return fetchAPI('/api/daily/stats');
}

// ============================================
// LEADERBOARD API
// ============================================

export async function getLeaderboard(limit: number = 10, category?: string) {
    const params = new URLSearchParams();
    params.append('limit', limit.toString());
    if (category) params.append('category', category);
    return fetchAPI(`/api/leaderboard?${params.toString()}`);
}

export async function getMyRank() {
    return fetchAPI('/api/leaderboard/me');
}

export async function getCategoryLeaders(category: string, limit: number = 5) {
    return fetchAPI(`/api/leaderboard/top/${category}?limit=${limit}`);
}

export async function seedDemoUsers() {
    return fetchAPI('/api/leaderboard/seed-demo', { method: 'POST' });
}

// ============================================
// ACHIEVEMENTS API
// ============================================

export async function getAllAchievements() {
    return fetchAPI('/api/achievements');
}

export async function getMyAchievements() {
    return fetchAPI('/api/achievements/me');
}

export async function checkAchievements() {
    return fetchAPI('/api/achievements/check', { method: 'POST' });
}

export async function getAchievementsByCategory(category: string) {
    return fetchAPI(`/api/achievements/category/${category}`);
}

// ============================================
// STREAK API
// ============================================

export async function getStreakStats() {
    return fetchAPI('/api/streak/stats');
}

export async function getStreakCalendar(days: number = 30) {
    return fetchAPI(`/api/streak/calendar?days=${days}`);
}

export async function getStreakMilestones() {
    return fetchAPI('/api/streak/milestones');
}

export async function getStreakFreezes() {
    return fetchAPI('/api/streak/freezes');
}

export async function recordStreakActivity() {
    return fetchAPI('/api/streak/record', { method: 'POST' });
}

// ============================================
// HEALTH CHECK
// ============================================

export async function healthCheck() {
    return fetchAPI('/health');
}

// Export base URL for debugging
export { API_BASE_URL };
