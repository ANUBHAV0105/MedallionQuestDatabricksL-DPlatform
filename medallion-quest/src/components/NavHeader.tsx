'use client';

// ============================================
// NAVIGATION HEADER COMPONENT
// Top navigation bar with branding and user menu
// ============================================

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bell,
    Settings,
    LogOut,
    LogIn,
    ChevronDown,
    Sparkles,
    Flame,
    User,
    UserPlus,
} from 'lucide-react';
import { cn, formatXP, getTierColor } from '@/lib/utils';
import { UserProfile } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

interface NavHeaderProps {
    user: UserProfile;
}

export function NavHeader({ user }: NavHeaderProps) {
    const tierColor = getTierColor(user.currentTier);
    const { isAuthenticated, user: authUser, logout } = useAuth();
    const [showDropdown, setShowDropdown] = useState(false);

    const displayUser = isAuthenticated && authUser ? authUser : user;
    const displayName = isAuthenticated && authUser ? authUser.username : user.username;

    return (
        <header className="sticky top-0 z-40 w-full border-b border-gray-700/50 bg-lakehouse-bg/80 backdrop-blur-xl">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo */}
                <div className="flex items-center gap-3">
                    <Link href="/">
                        <motion.div
                            className="flex items-center gap-2 cursor-pointer"
                            whileHover={{ scale: 1.02 }}
                        >
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-lakehouse-highlight to-orange-600 flex items-center justify-center">
                                <Sparkles className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-white tracking-tight">
                                    Medallion<span className="text-lakehouse-highlight">Quest</span>
                                </h1>
                                <p className="text-[10px] text-gray-500 uppercase tracking-widest -mt-1">
                                    Lakehouse Mastery
                                </p>
                            </div>
                        </motion.div>
                    </Link>
                </div>

                {/* Center: Quick Stats */}
                <div className="hidden md:flex items-center gap-6">
                    <QuickStat
                        icon={<Sparkles className="w-4 h-4" />}
                        label="XP"
                        value={formatXP(isAuthenticated && authUser ? authUser.total_xp : user.xp)}
                        color={tierColor}
                    />
                    <div className="w-px h-8 bg-gray-700" />
                    <QuickStat
                        icon={<Flame className="w-4 h-4" />}
                        label="Streak"
                        value={`${isAuthenticated && authUser ? authUser.streak : user.streak}d`}
                        color="#ff6b35"
                    />
                </div>

                {/* Right: User Menu */}
                <div className="flex items-center gap-4">
                    {/* Notifications */}
                    <button className="relative p-2 rounded-lg hover:bg-gray-800 transition-colors">
                        <Bell className="w-5 h-5 text-gray-400" />
                        <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-lakehouse-highlight" />
                    </button>

                    {/* User Avatar & Dropdown */}
                    <div className="relative">
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            onClick={() => setShowDropdown(!showDropdown)}
                            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full bg-gray-800/50 hover:bg-gray-800 transition-colors"
                        >
                            <div
                                className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2"
                                style={{
                                    borderColor: tierColor,
                                    background: `${tierColor}22`,
                                    color: tierColor,
                                }}
                            >
                                {displayName.charAt(0).toUpperCase()}
                            </div>
                            <span className="text-sm text-gray-300 hidden sm:inline max-w-[100px] truncate">
                                {displayName}
                            </span>
                            <ChevronDown className={cn(
                                "w-4 h-4 text-gray-500 transition-transform",
                                showDropdown && "rotate-180"
                            )} />
                        </motion.button>

                        {/* Dropdown Menu */}
                        <AnimatePresence>
                            {showDropdown && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="absolute right-0 mt-2 w-56 py-2 bg-gray-800 rounded-xl border border-gray-700 shadow-xl"
                                >
                                    {isAuthenticated && authUser ? (
                                        <>
                                            {/* User Info */}
                                            <div className="px-4 py-3 border-b border-gray-700">
                                                <p className="text-sm font-semibold text-white truncate">
                                                    {authUser.username}
                                                </p>
                                                <p className="text-xs text-gray-400 truncate">
                                                    {authUser.email}
                                                </p>
                                                <p className="text-xs text-lakehouse-highlight mt-1">
                                                    Level {authUser.level} • {authUser.title}
                                                </p>
                                            </div>

                                            {/* Menu Items */}
                                            <div className="py-1">
                                                <DropdownItem
                                                    icon={<User className="w-4 h-4" />}
                                                    label="Profile"
                                                    onClick={() => setShowDropdown(false)}
                                                />
                                                <DropdownItem
                                                    icon={<Settings className="w-4 h-4" />}
                                                    label="Settings"
                                                    onClick={() => setShowDropdown(false)}
                                                />
                                            </div>

                                            {/* Logout */}
                                            <div className="border-t border-gray-700 pt-1">
                                                <DropdownItem
                                                    icon={<LogOut className="w-4 h-4" />}
                                                    label="Logout"
                                                    onClick={() => {
                                                        logout();
                                                        setShowDropdown(false);
                                                    }}
                                                    danger
                                                />
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            {/* Guest Info */}
                                            <div className="px-4 py-3 border-b border-gray-700">
                                                <p className="text-sm text-gray-400">
                                                    Playing as Guest
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    Sign in to save your progress
                                                </p>
                                            </div>

                                            {/* Auth Links */}
                                            <div className="py-1">
                                                <Link href="/login" onClick={() => setShowDropdown(false)}>
                                                    <DropdownItem
                                                        icon={<LogIn className="w-4 h-4" />}
                                                        label="Sign In"
                                                    />
                                                </Link>
                                                <Link href="/register" onClick={() => setShowDropdown(false)}>
                                                    <DropdownItem
                                                        icon={<UserPlus className="w-4 h-4" />}
                                                        label="Create Account"
                                                    />
                                                </Link>
                                            </div>
                                        </>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </header>
    );
}

interface QuickStatProps {
    icon: React.ReactNode;
    label: string;
    value: string;
    color: string;
}

function QuickStat({ icon, label, value, color }: QuickStatProps) {
    return (
        <div className="flex items-center gap-2">
            <div style={{ color }}>{icon}</div>
            <div className="text-right">
                <div className="text-sm font-semibold text-white">{value}</div>
                <div className="text-[10px] text-gray-500 uppercase">{label}</div>
            </div>
        </div>
    );
}

interface DropdownItemProps {
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
    danger?: boolean;
}

function DropdownItem({ icon, label, onClick, danger }: DropdownItemProps) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "w-full flex items-center gap-3 px-4 py-2 text-sm transition-colors",
                danger
                    ? "text-red-400 hover:bg-red-900/20"
                    : "text-gray-300 hover:bg-gray-700"
            )}
        >
            {icon}
            {label}
        </button>
    );
}

export default NavHeader;
