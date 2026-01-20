'use client';

// ============================================
// AUTHENTICATION CONTEXT
// Manages user authentication state
// ============================================

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface User {
    id: number;
    username: string;
    email: string;
    title: string;
    level: number;
    xp: number;
    total_xp: number;
    streak: number;
    quests_completed: number;
    spark_energy: number;
    max_spark_energy: number;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
}

interface AuthContextType extends AuthState {
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    register: (username: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = 'medallion_quest_token';

export function AuthProvider({ children }: { children: ReactNode }) {
    const [state, setState] = useState<AuthState>({
        user: null,
        token: null,
        isLoading: true,
        isAuthenticated: false,
    });

    // Load token from localStorage on mount
    useEffect(() => {
        const token = localStorage.getItem(TOKEN_KEY);
        if (token) {
            fetchUserWithToken(token);
        } else {
            setState(prev => ({ ...prev, isLoading: false }));
        }
    }, []);

    async function fetchUserWithToken(token: string) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.ok) {
                const user = await response.json();
                setState({
                    user,
                    token,
                    isLoading: false,
                    isAuthenticated: true,
                });
            } else {
                // Invalid token
                localStorage.removeItem(TOKEN_KEY);
                setState({
                    user: null,
                    token: null,
                    isLoading: false,
                    isAuthenticated: false,
                });
            }
        } catch (error) {
            localStorage.removeItem(TOKEN_KEY);
            setState({
                user: null,
                token: null,
                isLoading: false,
                isAuthenticated: false,
            });
        }
    }

    async function login(email: string, password: string) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                const { user, token } = data;
                localStorage.setItem(TOKEN_KEY, token.access_token);
                setState({
                    user,
                    token: token.access_token,
                    isLoading: false,
                    isAuthenticated: true,
                });
                return { success: true };
            } else {
                return { success: false, error: data.detail || 'Login failed' };
            }
        } catch (error) {
            return { success: false, error: 'Network error. Please try again.' };
        }
    }

    async function register(username: string, email: string, password: string) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ username, email, password }),
            });

            const data = await response.json();

            if (response.ok && data.success) {
                const { user, token } = data;
                localStorage.setItem(TOKEN_KEY, token.access_token);
                setState({
                    user,
                    token: token.access_token,
                    isLoading: false,
                    isAuthenticated: true,
                });
                return { success: true };
            } else {
                return { success: false, error: data.detail || 'Registration failed' };
            }
        } catch (error) {
            return { success: false, error: 'Network error. Please try again.' };
        }
    }

    function logout() {
        localStorage.removeItem(TOKEN_KEY);
        setState({
            user: null,
            token: null,
            isLoading: false,
            isAuthenticated: false,
        });
    }

    async function refreshUser() {
        if (state.token) {
            await fetchUserWithToken(state.token);
        }
    }

    return (
        <AuthContext.Provider
            value={{
                ...state,
                login,
                register,
                logout,
                refreshUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}

export default AuthContext;
