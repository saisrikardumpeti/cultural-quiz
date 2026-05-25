# 🎓 Culture Guide: Interactive Subreddit Onboarding & Verification

> **Move moderation from punitive to educational.** Move away from passive text sidebars, cold AutoModerator removals, and instant bans. Culture Guide is a gamified, identity-secure verification portal built natively on **Reddit Devvit Web** that turns subreddit rules into interactive, fun learning experiences.

---

## 🚀 The Tech Stack

Culture Guide leverages a cutting-edge full-stack architecture tailored for Reddit's modern app environment:
- **Frontend**: React 19, Tailwind CSS 4, Vite (embedded seamlessly inside an iFrame on Reddit)
- **Backend**: Node.js v22 serverless environment, Hono Router, `@devvit/web/server`
- **State & Security**: Identity-locked Redis caching and Scheduler automation
- **AI Engine**: OpenAI API integration for dynamic rule-to-question generation

---

## 🎯 Why Culture Guide?

Every community moderator dreads the day their niche subreddit hits the front page. Viral growth brings passion, but it also triggers the **"Eternal September"** phenomenon—where a community's unique culture and strict rules are instantly diluted by newcomers who do not read the sidebar.

### Standard Moderation Tools Fail:
* **AutoModerator** removes posts with cold, generic, and automated text responses that leave new users feeling alienated or shadowbanned.
* **Banning users** immediately halts long-term community growth and engagement.
* **The "Mobile Mod Deficit"** makes it virtually impossible for moderators to handle massive post queues from their phones.

### The Culture Guide Philosophy:
*What if instead of penalizing a user for breaking a rule, we invited them into a fun, 60-second interactive quiz where they learn the rules to instantly unlock their post?*

Culture Guide creates a supportive **friction-then-reward** loop that onboarding users love, raising subreddit content quality without losing contributors.

---

## ⚙️ How It Works (The Automation Loop)

Here is a step-by-step sequence of how the Culture Guide seamlessly intercepts, verifies, and rewards new users:

```mermaid
sequenceDiagram
    autonumber
    actor User as Subreddit Member
    participant Reddit as Reddit Platform
    participant Backend as Culture Guide Backend
    participant AI as OpenAI API
    participant DB as Redis State

    User->>Reddit: Submits a new post
    Note over Reddit,Backend: PostCreate Trigger Fires
    Backend->>Reddit: 1. Instantly removes original post (pending check)
    Backend->>DB: 2. Fetches cached rule questions
    alt Question Bank is low (< Threshold)
        Backend->>Reddit: Fetches current Subreddit Rules
        Backend->>AI: Generates fresh rules-based questions
        Backend->>DB: Appends questions to Question Bank
    end
    Backend->>Reddit: 3. Submits "Ghost" Quiz Post & immediately removes it from feed
    Backend->>DB: 4. Saves quiz data & associates with user/post
    Backend->>Reddit: 5. Sends private link via Modmail
    Reddit-->>User: Delivers Modmail notification with Quiz URL
    
    User->>Reddit: Clicks Quiz Link (opens custom Devvit Web frame)
    Reddit->>Backend: Loads React Splash / Game (Client/Server handshake)
    Backend->>DB: Validates session (identity-lock & expiration check)
    User->>Backend: Submits completed answers
    
    alt Quiz Passed
        Backend->>Reddit: Approves original post (makes it public)
        Backend->>Reddit: Grants "Cultural Contributor" flair
        Backend->>DB: Marks quiz status as "passed"
        Backend-->>User: Displays "Verification Successful! 🎉"
    else Quiz Failed
        Backend->>DB: Marks quiz status as "failed"
        Backend-->>User: Displays review feedback (explanations of rules)
    end
```

### 1. The Intercept
When an unverified user submits a post, our backend `PostCreate` trigger instantly filters the post, removing it from the public feed to protect community sanity while verification is pending.

### 2. The Modmail Invitation
The app automatically routes a helpful, customized Modmail notification to the author containing a direct private link to a personalized, hidden **"Ghost Post"** containing the interactive verification quiz.

### 3. The Interactive Web App
When the user clicks the link, they open a beautiful, native React iframe within Reddit. Using OpenAI, the app automatically converts the subreddit's **official rules** into dynamic multiple-choice or true/false questions.

### 4. The Automated Reward
If the user passes the quiz (e.g. 2 out of 3 correct):
* Their original post is **instantly approved** and brought to life in the feed.
* They are permanently awarded the **"Cultural Contributor"** user flair, bypassing future intercepts.
* The "Ghost Post" quiz instance is flagged as completed to prevent cheating or repeat plays.

---

## 🛠️ Configuration & Setup (Moderator Guide)

### Prerequisites
1. **Subreddit Rules Configured**: Ensure your subreddit has established rules in the Reddit Mod Tool settings. The app automatically fetches and transforms these into quiz questions.
2. **OpenAI API Key**: To generate questions dynamically, you will need an OpenAI API key.

### App Settings
You can configure the onboarding settings in the Devvit App Settings panel:

| Setting Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `openAIAPIKey` | `string` (Secret) | - | Secure OpenAI API Key used to generate unique questions. |
| `totalQuestions` | `number` | `3` | Total number of questions presented to the user during verification. |
| `correctQuestions` | `number` | `2` | Number of correct answers required to pass the verification quiz. |
| `questionBankThreshold` | `number` | `50` | Number of questions cached in Redis before the app relies purely on the bank to save API tokens. |

> [!TIP]
> **Optimizing API Cost:** Set `questionBankThreshold` to `30` or `50`. Once the Redis database accumulates this many unique questions, the system stops calling the OpenAI API entirely and serves random, pre-generated questions directly from your secure local bank.

---

## 💻 Developer & Playtest Guide

### Project Architecture
```
├── devvit.json          # Devvit app configuration and settings schema
├── package.json         # Scripts and project dependencies
├── src
│   ├── client           # Frontend React iframe application (UI)
│   │   ├── components   # Core UI components (Quiz, Feedback, etc.)
│   │   ├── game.tsx     # Expanded View (the primary quiz screen)
│   │   └── splash.tsx   # Inline View (the initial feed interface)
│   ├── server           # Secure server-side Hono application
│   │   ├── core         # LLM integration, question bank cache, and expiry jobs
│   │   ├── api.ts       # Secure Hono REST endpoints
│   │   └── triggers.ts  # Event triggers (onAppInstall, onPostCreate)
│   └── shared           # Shared Types & interfaces
```

### Installation & Local Setup

1. **Clone and install dependencies:**
   ```bash
   cd cultural-quiz
   npm install
   ```

2. **Log in to Reddit Devvit CLI:**
   ```bash
   npm run login
   ```

3. **Start the local Devvit playtest environment:**
   ```bash
   npm run dev
   ```
   *This starts the local compiler, registers your test environment, and launches the playtest subreddit.*

### Available Commands

* `npm run dev` - Starts the Devvit playtest server (`devvit playtest`) and watches files for changes.
* `npm run build` - Bundles the client assets using Vite.
* `npm run type-check` - Compiles TypeScript and executes a static type verification.
* `npm run lint` - Validates the codebase using ESLint to enforce rules and formatting standards.
* `npm run launch` - Packages the app, uploads, and publishes it to the Reddit Developer Portal.

---

## 🔒 Security & Optimization Features

* **Identity-Aware Verification Core:**
  Quiz URLs point to custom posts, but the interactive React app enforces strict token-free checks. It compares the current active user `userId` to the quiz owner record in Redis. Link-sharing or cheat attempts by external users are instantly blocked.
* **Server-Side Verification Logic:**
  All questions, answers, and evaluation rules are kept completely off the client-side JavaScript. This prevents users from inspecting the iframe source or hacking client variables to bypass the rules.
* **12-Hour Ticket Expiration:**
  Redis TTL and Devvit's internal `Scheduler` handle automatic quiz expiration. Abandoned verification slots expire after 12 hours, deleting dangling keys to keep the database tidy.
* **Smart Notification Fallback:**
  If a user has extremely strict private messaging rules that reject Direct Messages (triggering gRPC errors), Culture Guide automatically falls back to secure subreddit **Modmail** to deliver the invitation link.
