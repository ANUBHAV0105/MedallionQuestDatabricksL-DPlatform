import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-inter",
});

export const metadata: Metadata = {
    title: "Medallion Quest | Master the Databricks Lakehouse",
    description: "A gamified journey from Data Novice to Lakehouse Legend. Master Databricks through quests, challenges, and boss battles.",
    keywords: ["Databricks", "Data Engineering", "Delta Lake", "Spark", "Learning Platform", "Gamification"],
    authors: [{ name: "Medallion Quest Team" }],
    openGraph: {
        title: "Medallion Quest | Master the Databricks Lakehouse",
        description: "Transform from Data Novice to Lakehouse Legend through gamified learning.",
        type: "website",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark">
            <body className={`${inter.variable} font-sans antialiased bg-lakehouse-bg text-gray-100 min-h-screen`}>
                {/* Cyber Grid Background */}
                <div className="fixed inset-0 cyber-grid-bg opacity-50 pointer-events-none" />

                {/* Gradient Orbs */}
                <div className="fixed top-0 left-1/4 w-96 h-96 bg-lakehouse-highlight/10 rounded-full blur-3xl pointer-events-none" />
                <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

                {/* Main Content with Auth Provider */}
                <AuthProvider>
                    <div className="relative z-10">
                        {children}
                    </div>
                </AuthProvider>
            </body>
        </html>
    );
}
