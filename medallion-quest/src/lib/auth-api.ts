// ============================================
// AUTHENTICATION API
// ============================================

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Helper to make fetch requests (duplicated here to keep auth-api standalone)
async function authFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string> || {}),
    };

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(error.detail || `HTTP ${response.status}`);
    }

    return response.json();
}

export async function register(username: string, email: string, password: string) {
    return authFetch('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ username, email, password }),
    });
}

export async function login(email: string, password: string) {
    return authFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
}

export async function getCurrentUser(token: string) {
    return authFetch('/api/auth/me', {
        headers: {
            'Authorization': `Bearer ${token}`,
        },
    });
}

export async function logout() {
    return authFetch('/api/auth/logout', { method: 'POST' });
}
