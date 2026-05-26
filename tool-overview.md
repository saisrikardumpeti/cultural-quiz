# 🎓 Culture Guide: Tool Overview & Capabilities

**Culture Guide** is a gamified, identity-secure onboarding and verification portal built natively on **Reddit Devvit Web**. It transforms subreddit moderation from punitive (passive text sidebars, cold AutoModerator removals, instant bans) into an educational, interactive, and friendly learning experience.

Instead of alienating new contributors for breaking rules they did not read, Culture Guide invites them into a **60-second interactive quiz** about the subreddit's rules. Passing the quiz instantly approves their post and awards them a custom flair, maintaining subreddit quality while encouraging long-term engagement.

---

## 🎯 Core Philosophy & Why It Matters

When a subreddit goes viral or experiences sudden growth, it faces the **"Eternal September"** phenomenon—a massive influx of new users who post content without reading the sidebar or understanding the community's unique culture.

* **Standard Moderation Fails:**
  * **AutoModerator** removes posts with impersonal automated comments, leaving users feeling frustrated or shadowbanned.
  * **Mod Queues** quickly become backlogged, especially for mobile moderators.
  * **Bans** discourage new contributors and stunt community growth.
* **The Culture Guide Solution:**
  * Introduces a **friction-then-reward** onboarding loop.
  * Teaches community rules interactively when a user is most motivated—right after they submit their first post.
  * Automates verification and post approval, drastically reducing moderator workload.

---

## ⚙️ Key Capabilities & Features

### 1. Automated Guard & Interception
When an unverified member (lacking the "Cultural Contributor" flair) submits a post:
* The app's backend `onPostCreate` trigger instantly intercept-filters the post, removing it from the public feed to protect the community.
* App-generated posts and bots are automatically ignored to prevent infinite feedback loops.

### 2. Dynamic AI-Powered Question Generation
* Culture Guide fetches the subreddit's official rules using the Reddit API.
* It uses **OpenAI's LLM** to dynamically convert those rules into clear, engaging multiple-choice and true/false questions, complete with constructive explanations for correct and incorrect answers.

### 3. Redis-Cached Question Bank (Cost-efficiency)
To keep API token usage minimal and avoid excessive OpenAI API costs:
* Generated questions are automatically stored in a secure Redis question bank.
* **The Threshold Mechanism:** Once the question bank accumulates a moderator-defined number of questions (e.g., 50), the system stops calling the OpenAI API entirely and serves random, pre-generated questions directly from the local bank.

### 4. The "Ghost Post" Invitation Loop
* Rather than loading the quiz on the public post, the app automatically spawns a personalized, hidden **"Ghost Post"** containing the interactive verification quiz and removes it from the public feed immediately.
* It sends a personalized invite directly to the author via **Modmail** (with a fallback system to handle users with private messaging restrictions), which includes a private link to their personal quiz post.

### 5. Identity-Locked & Server-Side Security
* **Cheat Prevention:** Quiz instances are identity-locked. The React app inside the Devvit iframe compares the active user's `userId` to the owner record in Redis. External users cannot access, view, or cheat on another user's quiz.
* **Server-Side Evaluation:** All question answers, choices, and evaluation logics are computed server-side in Node.js. No answer keys are stored in the client-side JavaScript, preventing users from inspecting the source code or using browser tools to bypass the quiz.

### 6. Scheduled 12-Hour Ticket Expiration
* If a user abandons their quiz, the verification ticket automatically expires after 12 hours.
* Devvit's internal `Scheduler` runs a background task (`expireQuiz`) to clean up Redis keys and delete dangling references, keeping the database organized and tidy.

---

## 🛠️ Moderator Guide (Configuration & Setup)

Setting up the Culture Guide is designed to be plug-and-play for subreddit moderators.

### 1. Prerequisites
1. **Subreddit Rules Configured:** The app relies on your official rules in the Reddit Mod Tool settings. Ensure they are written clearly, as the AI reads them directly.
2. **OpenAI API Key:** A secure API Key to generate rules-based questions dynamically.

### 2. Configuration Parameters
Moderators can customize the app settings in the Devvit App Settings panel:

| Setting Name | Key | Type | Default Value | Description |
| :--- | :--- | :--- | :--- | :--- |
| **OpenAI Key** | `openAIAPIKey` | `string` (Secret) | *(Empty)* | Secure OpenAI API key used to generate unique quiz questions. |
| **Total Questions** | `totalQuestions` | `number` | `3` | The number of questions presented to the user during verification. |
| **Passing Criteria** | `correctQuestions` | `number` | `2` | The number of correct answers required to pass the verification quiz. |
| **Question Bank Threshold** | `questionBankThreshold` | `number` | `50` | Number of questions cached in Redis before the app relies purely on the local bank to save API tokens. |

### 3. Moderator Workflow
* **Installation:** Install the app on your subreddit. The install trigger (`onAppInstall`) will automatically register a new user flair template: **"Cultural Contributor"**.
* **Enter Settings:** Provide the OpenAI key and adjust passing criteria (e.g., requires answering 2 out of 3 questions correctly).
* **Automatic Operation:** Once configured, the bot operates silently in the background. Moderators do not need to actively manage, approve, or interact with unverified posts; the bot does all the heavy lifting!

---

## 👤 Subreddit Member (User) Journey

Culture Guide delivers an elegant and responsive onboarding flow for new contributors:

```mermaid
flowchart TD
    A[User Submits Post] --> B[Post Intercepted & Removed]
    B --> C[Modmail Sent with Private Quiz URL]
    C --> D[User Clicks URL & Opens React Quiz inside Reddit Iframe]
    D --> E{User Submits Quiz}
    E -->|Passed| F[Post Approved & Published]
    F --> G[Granted 'Cultural Contributor' Flair]
    E -->|Failed| H[Show Custom Explanations for Failed Rules]
    H --> I[User Stays Unverified & Post Remains Removed]
```

### Step 1: Submission & Interception
* A new member writes and submits a post.
* The post is temporarily filtered from the public feed.
* The user is instantly sent a friendly modmail explaining that the subreddit uses an educational verification quiz to introduce new members to their rules.

### Step 2: Taking the Quiz
* The user clicks the secure link in their modmail, opening a native React iframe directly inside the Reddit app/website.
* A beautifully styled, interactive screen guides the user through multiple-choice questions about the subreddit rules.

### Step 3: Instant Outcomes
* **On Success (Pass):**
  * The user's post is **instantly approved** and becomes visible on the subreddit feed.
  * The user is automatically awarded the **"Cultural Contributor"** user flair, which whitelist-grants them immunity from future quiz challenges.
  * They see a celebratory, positive screen confirming their verification.
* **On Failure (Fail):**
  * The user is shown detailed, constructive feedback explaining why their chosen answers were incorrect and teaching them the true spirit of the rules.
  * Their post remains filtered, and they are encouraged to review the rules for their next submission.

---

## 💻 Tech Stack & Architecture

Culture Guide is structured following Devvit's modern client-server guidelines:

* **Frontend (`src/client`):** React 19, Tailwind CSS 4, and Vite.
  * `splash.tsx`: The initial lightweight entry point displayed in the feed.
  * `game.tsx`: The primary, fully featured expanded view for the interactive quiz.
  * `Quiz.tsx` & `QuizFeedback.tsx`: Component-driven views presenting active questions and review states.
* **Backend (`src/server`):** Node.js serverless Hono Router environment.
  * `triggers.ts`: Core event listeners (`onAppInstall` and `onPostCreate`).
  * `api.ts`: Secure REST endpoints for quiz validation, submission, and status checkups.
  * `core/`: State utilities, question bank local cache handles, LLM prompt templates, and expiration jobs.
