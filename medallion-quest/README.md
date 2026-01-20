# 🏅 Medallion Quest: User Guide

Welcome to **Medallion Quest**, a gamified platform designed to help you master the Databricks Lakehouse architecture. This guide will walk you through the application, from your first login to becoming a Lakehouse Legend.

---

## 🚀 Getting Started

### 1. Account Creation & Login
Everything starts with your identity. Progress is tracked per-user, so you need an account.
- **Sign Up**: Navigate to the registration page. Enter a unique username, email, and password.
- **Login**: Use your credentials to sign in.
- **Guest Mode**: You can explore the dashboard as a guest, but your progress won't be saved!

---

## 🗺️ The Dashboard

Once logged in, you enter the **Command Center**. Here's what you see:

- **Medallion Map**: The central tree showing your journey from user ingestion (Bronze) to refined insights (Gold) and governance (Platinum).
- **Profile Card**: Top-left. Shows your current **Level**, **Title** (e.g., "Data Novice"), and **XP**.
- **Spark Energy**: ⚡ You need energy to start quests. Percentage regenerates over time.
- **Streak Counter**: 🔥 Keep your learning habit alive by completing at least one action daily.

---

## ⚔️ Mastering Quests

### 2. Starting a Quest
Your journey begins at the **Bronze Tier**.
1.  Click on an **Available** (unlocked) quest, like *"The Auto-Loader Ritual"*.
2.  Review the **Objectives** and **Spark Cost**.
3.  Click **Start Quest**. This consumes Spark Energy.

### 3. The Code Lab
You are now in the quest interface.
- **The Challenge**: Read the instructions on the left.
- **The Editor**: Write your PySpark/SQL code in the center panel.
- **Validation**: Click **Run Validation** to test your solution.
    - The system runs your code against real regex patterns and logic checks.
    - **Hints**: If you get stuck, the AI validator provides specific hints based on your errors.
- **Completion**: Achieve a passing score (usually 70%+) to earn XP and unlock the next quest.

---

## 🏆 Progression & Tiers

 As you complete quests, you gain **XP** and level up.
- **Bronze Medallion**: Unlocked by default. Focuses on raw data ingestion (Auto Loader, Lakeflow).
- **Silver Medallion**: Unlocks after completing Bronze. Focuses on transformation and quality (DLT, Liquid Clustering).
- **Gold Medallion**: Advanced analytics and AI (Mosaic AI, Genie).
- **Platinum Medallion**: The ultimate test of governance (Unity Catalog).

---

## 🌟 Daily Challenges

Looking for a boost?
- Check the **Daily Challenge** card on the dashboard.
- These are time-limited, higher-difficulty quests (often "Boss Challenges").
- Completing them awards **Bonus XP** and helps maintain your streak.

---

## 📊 Leaderboard

Compete with your peers!
- Click the **Leaderboard** button in the Quick Actions menu.
- See where you rank globally based on Total XP.
- Watch your name climb as you master more Lakehouse concepts!

---

## 🛠️ Technical Support

**Resetting Progress**:
If you want to start fresh, you can create a new account. Each user has completely isolated progress.

**Troubleshooting**:
- **"Spark Energy Low"**: Wait a few minutes for it to regenerate.
- **"Validation Failed"**: Read the error message carefully! The validator looks for specific Databricks best practices (e.g., `cloudFiles` options, `checkpointLocation`).

---


---

## 🏗️ Architecture

Medallion Quest is built on a modern stack using Next.js for the frontend and FastAPI for the backend, with a focus on JWT authentication and isolated user progress.

### System Architecture, Data Flow & Schema
![Architecture Diagrams](./docs/architecture_diagram.png)

---

*Embark on your journey. The Lakehouse awaits!* 🌊
