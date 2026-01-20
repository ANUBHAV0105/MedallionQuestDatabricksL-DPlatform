import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: "class",
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                // Cyber-Lakehouse Theme
                lakehouse: {
                    bg: "#0a0e1a",
                    card: "#111827",
                    accent: "#1e3a5f",
                    highlight: "#ff6b35",
                    bronze: "#cd7f32",
                    silver: "#c0c0c0",
                    gold: "#ffd700",
                    platinum: "#e5e4e2",
                    diamond: "#b9f2ff",
                    spark: "#ff9500",
                    delta: "#00d4aa",
                    unity: "#7c3aed",
                },
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "cyber-grid":
                    "linear-gradient(rgba(30, 58, 95, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(30, 58, 95, 0.3) 1px, transparent 1px)",
                "metallic-bronze":
                    "linear-gradient(135deg, #cd7f32 0%, #8b4513 50%, #cd7f32 100%)",
                "metallic-silver":
                    "linear-gradient(135deg, #e8e8e8 0%, #a8a8a8 50%, #e8e8e8 100%)",
                "metallic-gold":
                    "linear-gradient(135deg, #ffd700 0%, #b8860b 50%, #ffd700 100%)",
                "metallic-platinum":
                    "linear-gradient(135deg, #e5e4e2 0%, #a0a0a0 50%, #e5e4e2 100%)",
            },
            backgroundSize: {
                "grid-size": "50px 50px",
            },
            animation: {
                "pulse-glow": "pulseGlow 2s ease-in-out infinite",
                "float": "float 3s ease-in-out infinite",
                "spark": "spark 1.5s ease-in-out infinite",
                "level-up": "levelUp 0.6s ease-out",
            },
            keyframes: {
                pulseGlow: {
                    "0%, 100%": { boxShadow: "0 0 20px rgba(255, 107, 53, 0.4)" },
                    "50%": { boxShadow: "0 0 40px rgba(255, 107, 53, 0.8)" },
                },
                float: {
                    "0%, 100%": { transform: "translateY(0px)" },
                    "50%": { transform: "translateY(-10px)" },
                },
                spark: {
                    "0%, 100%": { opacity: "1" },
                    "50%": { opacity: "0.5" },
                },
                levelUp: {
                    "0%": { transform: "scale(1)", opacity: "0" },
                    "50%": { transform: "scale(1.2)", opacity: "1" },
                    "100%": { transform: "scale(1)", opacity: "1" },
                },
            },
        },
    },
    plugins: [],
};

export default config;
