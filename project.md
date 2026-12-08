# Levora — AI-Powered Career Coach & Guidance Platform

**Levora** (`nextstepai`) is an AI-driven career growth and coaching platform built with **Next.js 15**, **React 19**, **MongoDB/Mongoose**, **NextAuth.js v5**, and a unified AI service (**Google Gemini** + **OpenRouter**). It helps users build ATS-friendly resumes, generate tailored cover letters, practice Technical & STAR Behavioral mock interviews, analyze Indian market industry insights, and discover relevant jobs.

> **Tagline**: Level up your career with AI.

---

## Table of Contents

1. [Core Features](#-core-features)
2. [Tech Stack & Key Packages](#-tech-stack--key-packages)
3. [Architecture Overview](#-architecture-overview)
4. [Directory & File Structure](#-directory--file-structure)
5. [Database Models (Mongoose)](#-database-models-mongoose)
6. [Server Actions & Mobile REST API](#-server-actions--mobile-rest-api)
7. [AI Engine & Caching Strategy](#-ai-engine--caching-strategy)
8. [Background Jobs (Inngest)](#-background-jobs-inngest)
9. [Environment Variables](#-environment-variables)
10. [Local Development & Scripts](#-local-development--scripts)

---

## Core Features

### 1. Authentication, Security & Onboarding
- **NextAuth v5 (JWT strategy)**: Google OAuth 2.0 + Credentials (Email/Password with `bcryptjs`).
- **Route Protection (`middleware.js`)**: Protects `/dashboard`, `/resume`, `/interviewprep`, `/cover-letter`, `/job-finding`, `/profile`, and `/settings`; redirects authenticated users away from auth routes (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`).
- **Profile Completion & Onboarding**: Captures industry, sub-industry, experience tier (`fresher`, `junior`, `mid`, `senior`), skills, education, social links, and Cloudinary profile avatars.
- **Account Deletion (`deleteAccount`)**: Removes the user along with their Resume, CoverLetters, Assessments, Reviews, and Notifications (while intentionally retaining IndustryInsight records).

### 2. Industry Insights & Readiness Dashboard (`/dashboard`)
- **Per-User Cached Analytics (`actions/industryInsight.js`)**: Generates Indian job market insights (salary ranges in INR, experience-based bands, remote/hybrid/onsite hiring split, top skills, skill salary boosts, top hiring companies, key trends, entry-level/switch tips, and certifications).
- **Caching & Rate Control**:
  - **6-month cache** stored in MongoDB per user (`lastGeneratedAt`, `nextUpdate`).
  - **7-day manual refresh lock** (`lastManualRefreshAt`) to conserve free AI quota.
  - **3-Tier Fallback**: User's existing DB insight → recent same-industry record from another user (with personal fields stripped) → tailored static fallback.
- **Readiness Score**: Computed dynamically from skill match (40%), experience level (30%), and profile completeness (30%).

### 3. AI Mock Interview Simulator (`/interviewprep` & `/interviewprep/mock`)
- **Dual Modes**:
  - **Technical MCQ**: Tailored to user's tech stack/skills, industry, difficulty (`Beginner`, `Intermediate`, `Expert`), count (`5`, `10`, `15`, `20`), and company flavor (`Startup`, `MNC`, `Big Tech`), with explanations and AI-generated improvement tips.
  - **STAR Behavioral**: Open-ended behavioral questions evaluated on **Situation, Task, Action, Result** (`0–5` each), overall score (`0–100`), feedback, and missing keywords.
- **Analytics**: Performance trend charts (`recharts`), stats cards, and full assessment history saved in `Assessment`.
- **Static Fallback**: Industry-aware mock questions in `data/mock-interviews.js` (`tech`, `finance`, `behavioral`, `behavioralStar`).

### 4. AI Resume Builder (`/resume`)
- **Structured Builder + Live Preview**: Contact info, summary, skills, experience, education, projects, plus Redux Toolkit state management (`lib/resumeSlice.js`, `lib/store.js`).
- **Multiple Resume Templates**: `AtsClassic`, `Creative`, `CreativePortfolio`, `ExecutivePremium`, `Minimal`, `Modern`, `ModernProfessional`, `Professional`, `SmartPro`, and `TechDeveloper`.
- **AI Assistance & Rate Limits**: Bullet/content improver (`improveWithAI`), AI summary generator (`generateSummary`), resume analysis (`analyzeResume`), and ATS score check (`getATSScore`) with daily usage counters (`aiImproveCount`, `aiAtsCount`).
- **Export (`lib/export-utils.js`)**: Export resumes to `.pdf` (`html2pdf.js`) and `.docx` (`docx`).

### 5. AI Cover Letter Generator (`/cover-letter`)
- Generates structured cover letters tailored to company name, role, and job description (`actions/cover-letter.js`).
- Supports viewing, editing (`[id]`), daily usage tracking, and deletion.

### 6. Job Discovery (`/job-finding`)
- Recommends jobs and niche roles matching user industry and sub-industry (`actions/jobs.js`, `data/jobs.js`).

### 7. Reviews & Notifications
- **Verified User Reviews (`actions/review.js`)**: Homepage review grid and marquee (`MarqueeReviews.jsx`, `ReviewGrid.jsx`), filtering out orphaned reviews where the author account no longer exists.
- **Notifications & Emails**: In-app notifications (`models/Notification.js`), push notifications via OneSignal (`lib/onesignal-server.js`), and transactional emails via Resend (`lib/mail.js`).

---

## Tech Stack & Key Packages

| Layer | Technology / Package |
| :--- | :--- |
| **Framework** | Next.js `15.5.9` (App Router, Server Actions), React `19.0.0` |
| **Styling & UI** | Tailwind CSS `4.0.0`, Radix UI primitives, Lucide React `0.542.0`, Framer Motion `12.38.0`, `next-themes`, `sonner` |
| **State & Forms** | Redux Toolkit `2.5.1`, React Hook Form `7.62.0`, Zod `3.23.8` |
| **Auth & Security** | NextAuth `5.0.0-beta.31`, `bcryptjs`, `jsonwebtoken` |
| **Database** | MongoDB Atlas with Mongoose `9.4.1` |
| **AI Services** | OpenAI SDK `6.29.0` (OpenRouter `openrouter/free`), Google Gemini (`@google/generative-ai`, `@google/genai`) |
| **Background & Messaging** | Inngest `3.54.0`, Resend `6.12.2`, OneSignal, Svix `1.90.0` |
| **Media & Documents** | Cloudinary `2.10.0`, `docx 8.5.0`, `html2pdf.js 0.12.0`, `@uiw/react-md-editor 4.0.8`, `recharts 3.1.2` |

---

## Architecture Overview

```mermaid
flowchart TD
    subgraph Client ["Client Layer"]
        Web["Next.js 15 App Router UI (React 19)"]
        Mobile["Mobile Clients"]
        Redux["Redux Store (Resume Builder)"]
    end

    subgraph Security ["Auth & Routing Guard"]
        Middleware["middleware.js (Protected & Auth Routes)"]
        NextAuth["NextAuth v5 (Google OAuth / Credentials)"]
        JWT["Mobile JWT Auth"]
    end

    subgraph Backend ["Server Actions & API Routes"]
        SA["Server Actions (actions/*.js)"]
        API["REST API (app/api/mobile/* & /api/inngest)"]
    end

    subgraph Services ["Integrations & Workers"]
        AI["lib/ai-service.js (Gemini -> OpenRouter Fallback)"]
        Inngest["Inngest Cron (6-Month Insights Refresh)"]
        Notify["Resend Email & OneSignal Push"]
        Cloud["Cloudinary Avatar Uploads"]
    end

    subgraph DB ["Persistence"]
        Mongo[("MongoDB Atlas (Mongoose)")]
    end

    Web --> Middleware --> NextAuth --> SA
    Web --> Redux
    Mobile --> JWT --> API
    SA --> AI
    SA --> Mongo
    SA --> Cloud
    SA --> Notify
    API --> AI
    API --> Mongo
    Inngest --> AI
    Inngest --> Mongo
```

---

## Directory & File Structure

```text
nextstepai/
├── actions/                          # Next.js Server Actions
│   ├── auth.js                       # Registration, email verification, password resets, completeProfile
│   ├── cover-letter.js               # Cover letter generation, daily usage, CRUD
│   ├── dashboard.js                  # Backward-compatible wrapper around industryInsight
│   ├── heroStats.js                  # Public landing page stats
│   ├── industryInsight.js            # Cached AI industry insights + 7-day lock + 3-tier fallback
│   ├── interview.js                  # Technical/Behavioral interview generation, STAR eval & history
│   ├── jobs.js                       # Recommended jobs & niche role generation
│   ├── notifications.js              # User notification queries & read/delete actions
│   ├── profile.js                    # Profile editing, Cloudinary upload, password, deleteAccount
│   ├── resume.js                     # Resume CRUD, AI improvement, summary & ATS score
│   ├── review.js                     # User review CRUD (filters deleted-user orphans)
│   └── user.js                       # User profile & onboarding status helpers
│
├── app/
│   ├── (auth)/                       # Auth pages: complete-profile, forgot-password, login, register, reset-password, verify-email
│   ├── (main)/                       # Protected app pages: dashboard, resume, cover-letter, interviewprep, job-finding, onboarding, profile, settings
│   ├── api/
│   │   ├── auth/[...nextauth]/       # NextAuth route handler
│   │   ├── auth/post-login/          # Post-login redirect handler
│   │   ├── inngest/                  # Inngest serve endpoint
│   │   └── mobile/                   # JWT-authenticated mobile API: login, register, me, dashboard, insights, interview, resume, cover-letter
│   ├── form-lib/                     # Form schemas & helpers (helper.js, schema.js)
│   ├── globals.css
│   ├── layout.js
│   ├── not-found.jsx
│   └── page.jsx                      # Public landing page
│
├── components/                       # Shared UI components, Header/HeaderAuth, Footer, Herosection, Reviews, ui/*
├── data/                             # Static datasets: faqs, features, howItWorks, industries, jobs, mock-interviews, testimonial
├── hooks/                            # Custom React hooks (use-fetch.js)
├── lib/                              # ai-service, auth, checkUser, cloudinary, export-utils, mail, mongoose, onesignal-server, store, tokens, utils, inngest/
├── models/                           # Mongoose schemas: Assessment, CoverLetter, IndustryInsight, Notification, Resume, Review, User
├── public/                           # Static images, logos, OneSignal service workers
├── styles/                           # Feature CSS: animations.css, dashboard.css, header.css
├── middleware.js                     # NextAuth session & route guard
├── next.config.mjs                   # Remote image patterns (Google, randomuser, img.clerk.com)
└── package.json
```

---

## Database Models (Mongoose)

| Model | File | Key Fields |
| :--- | :--- | :--- |
| **User** | [`models/User.js`](models/User.js) | `name`, `email`, `password`, `googleId`, `image`, `username`, `phone`, `location`, `bio`, `profilePicture`, `industry`, `subIndustry`, `skills`, `experience`, `socialLinks`, `languages`, `education`, `profileCompleted`, `role`, `isVerified`, `loginAttempts`, `lockUntil` |
| **IndustryInsight** | [`models/IndustryInsight.js`](models/IndustryInsight.js) | `userId` (unique), `industry`, `subIndustry`, `marketOutlook`, `growthRate`, `demandLevel`, `readinessScore`, `salaryRanges`, `salaryByExperience`, `hiringTrends`, `topSkills`, `skillSalaryBoost`, `topJobTitles`, `topCompanies`, `keyTrends`, `entryLevelTips`, `switchTips`, `certifications`, `lastGeneratedAt`, `lastManualRefreshAt`, `nextUpdate` |
| **Assessment** | [`models/Assessment.js`](models/Assessment.js) | `userId`, `quizScore`, `questions` (Mixed array), `category`, `improvementTip` |
| **Resume** | [`models/Resume.js`](models/Resume.js) | `userId` (unique), `contactInfo`, `summary`, `skills`, `experience`, `education`, `projects`, `content`, `aiImproveCount`, `aiImproveDate`, `aiAtsCount`, `aiAtsDate` |
| **CoverLetter** | [`models/CoverLetter.js`](models/CoverLetter.js) | `userId`, `companyName`, `jobTitle`, `jobDescription`, `content`, `structured`, `status` |
| **Notification** | [`models/Notification.js`](models/Notification.js) | User notification records |
| **Review** | [`models/Review.js`](models/Review.js) | `userId`, `rating`, `content` |

---

## Server Actions & Mobile REST API

### Server Actions (`actions/`)
- **`auth.js`**: `registerUser`, `verifyEmail`, `forgotPassword`, `resetPassword`, `resendVerificationEmail`, `loginWithMobile`, `checkUsernameAvailability`, `completeProfile`, `verifyIdentity`, `resetPasswordDirect`, `setProfilePassword`
- **`industryInsight.js`**: `getIndustryInsights(forceRefresh)`
- **`interview.js`**: `smartInterview`, `generateQuestions`, `generateQuiz`, `evaluateSTARResponse`, `saveQuizResult`, `getAssessments`
- **`resume.js`**: `saveResume`, `getResume`, `improveWithAI`, `getATSScore`, `generateSummary`, `analyzeResume`
- **`cover-letter.js`**: `getCoverLetterDailyUsage`, `GenerateCoverLetter`, `getCoverLetters`, `getCoverLetter`, `updateCoverLetter`, `deleteCoverLetter`
- **`jobs.js`**: `getRecommendedJobs`, `getNicheRoles`
- **`profile.js`**: `getFullProfileData`, `checkUsernameUnique`, `updatePersonalInfo`, `uploadProfilePicture`, `updateCareerInfo`, `updateSocialEducation`, `updatePassword`, `markFirstLoginSeen`, `deleteAccount`
- **`review.js`**: `addReview`, `getReviews`, `deleteReview`
- **`notifications.js`**: `getNotifications`, `markAsRead`, `markAllAsRead`, `deleteNotification`

### Mobile API (`/api/mobile/*`)
All protected endpoints verify a Bearer JWT signed with `NEXTAUTH_SECRET`:
- `POST /api/mobile/login` & `POST /api/mobile/register`
- `GET / PUT /api/mobile/me`
- `GET /api/mobile/dashboard`
- `GET / POST /api/mobile/insights`
- `GET / POST /api/mobile/interview`
- `GET / POST /api/mobile/resume`
- `GET / POST /api/mobile/cover-letter`

---

## AI Engine & Caching Strategy

`lib/ai-service.js` exposes `runAI(task, data, options)`:
1. **Priority 1 — Google Gemini Direct**: Runs `gemini-1.5-flash` if `GENERATIVE_AI_KEY` or `GEMINI_API_KEY` is configured.
2. **Priority 2 — OpenRouter Fallback**: Uses the OpenAI-compatible SDK (`https://openrouter.ai/api/v1`) with `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` (default: `openrouter/free`).
3. **JSON Robustness**: Uses `extractBestJson()` and `repairJson()` to skip schema/template placeholders echoed by thinking models, extract the final valid JSON object, and auto-repair truncated brackets or adapt `max_tokens` on credit-limit errors.

---

## Background Jobs (Inngest)

Defined in [`lib/inngest/functions.js`](lib/inngest/functions.js) and served at `app/api/inngest/route.js`:
- **`generateIndustryInsights` (`generate-industry-insights`)**: Runs every 6 months (`0 0 1 1,7 *` — Jan 1 and Jul 1 at midnight), iterates over `IndustryInsight` records, calls `runAI()` per user industry/sub-industry, and refreshes `salaryRanges`, `growthRate`, `demandLevel`, `topSkills`, `marketOutlook`, `keyTrends`, `topJobTitles`, `lastGeneratedAt`, and `nextUpdate`.

---

## Environment Variables

Configure these in `.env` (locally) and in your hosting platform (e.g., Vercel Environment Variables):

```bash
# NextAuth & App URLs
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Database
MONGODB_URI=your_mongodb_connection_string

# AI Providers
# GEMINI_API_KEY=optional_google_gemini_key
# GENERATIVE_AI_KEY=optional_google_ai_studio_key
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=openrouter/free

# Media (Cloudinary)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Email & Push Notifications
RESEND_API_KEY=your_resend_api_key
NEXT_PUBLIC_ONESIGNAL_APP_ID=your_onesignal_app_id
ONESIGNAL_REST_API_KEY=your_onesignal_rest_api_key
```

---

## Local Development & Scripts

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
3. **Other scripts**:
   - `npm run build` — Production build
   - `npm run start` — Start production server
   - `npm run lint` — Run ESLint
   - `npx inngest-cli@latest dev` — Optional local Inngest dashboard for background cron testing
