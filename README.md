# 🚀 Levora — AI-Powered Career Coach

Levora (`nextstepai`) is an AI-driven career coaching platform built with **Next.js 15**, **React 19**, **MongoDB/Mongoose**, and **NextAuth.js v5**. It helps users build ATS-friendly resumes, generate tailored cover letters, practice Technical & STAR Behavioral mock interviews, explore Indian job market insights, and discover relevant jobs using **OpenRouter** / **Google Gemini**.

> **Tagline**: Level up your career with AI.

---

## 🛠️ Tech Stack

- **Framework**: Next.js `15.5.9` (App Router, Server Actions), React `19.0.0`
- **Styling & UI**: Tailwind CSS v4, Radix UI, Framer Motion, Lucide React, Recharts, `next-themes`, `sonner`
- **Authentication**: NextAuth.js v5 (Google OAuth & Credentials with `bcryptjs` + JWT)
- **Database**: MongoDB Atlas with Mongoose `9.4.1`
- **AI Integration**: OpenRouter (`openrouter/free` via `openai` SDK) & Google Gemini (`@google/generative-ai`)
- **Background Jobs**: Inngest (6-month scheduled industry insight sync)
- **Notifications**: OneSignal (Push) & Resend (Transactional Email)
- **Media & Exports**: Cloudinary (Profile pictures), `html2pdf.js` (PDF), `docx` (Word)
- **State Management**: Redux Toolkit (`@reduxjs/toolkit`)

---

## ✨ Key Features

1. **AI Industry Insights (`/dashboard`)**: Personalized Indian job market salary benchmarks, skill demand, hiring trends, readiness score, 6-month MongoDB caching, 7-day manual refresh lock, and 3-tier fallback.
2. **AI Mock Interview Simulator (`/interviewprep`)**: Technical MCQ and STAR Behavioral interview modes with AI evaluation, improvement tips, performance analytics charts, and static fallback pools.
3. **AI Resume Builder (`/resume`)**: 10+ templates, live preview, AI content/summary improver, ATS checker, daily AI usage tracking, and `.pdf` / `.docx` export.
4. **AI Cover Letter Generator (`/cover-letter`)**: Role- and company-specific structured cover letters with CRUD management.
5. **Job Discovery (`/job-finding`)**: Personalized job recommendations and niche role discovery.
6. **Mobile REST API (`/api/mobile/*`)**: JWT-authenticated endpoints for login, register, profile, dashboard, insights, interview, resume, and cover letters.

---

## 📂 Project Architecture

```text
├── actions/            # Next.js Server Actions (Auth, AI, Resume, Interview, Insights, Profile)
├── app/                # App Router pages, layouts, and API routes
│   ├── (auth)/         # Login, Register, Verify Email, Forgot/Reset Password, Complete Profile
│   ├── (main)/         # Dashboard, Resume, Cover Letter, Interview Prep, Job Finding, Onboarding, Profile, Settings
│   └── api/            # NextAuth, Inngest, and Mobile REST API (/api/mobile/*)
├── components/         # Shared UI & feature components (Header, Reviews, Hero, ui/*)
├── data/               # Static datasets (industries, jobs, mock-interviews, faqs, testimonials)
├── hooks/              # Custom React hooks (use-fetch.js)
├── lib/                # Core utilities (ai-service, auth, mongoose, cloudinary, mail, inngest, store, export-utils)
├── models/             # Mongoose schemas (User, IndustryInsight, Assessment, Resume, CoverLetter, Notification, Review)
└── public/             # Static assets & OneSignal service workers
```

See [`project.md`](./project.md) for full technical documentation, database schemas, server action lists, and architecture diagrams.

---

## 🔑 Environment Variables

Configure these in `.env` (local) and your hosting provider (e.g., Vercel Environment Variables):

### 1. Authentication & App URLs
- `NEXTAUTH_SECRET`: Secure random secret (`npx auth secret`)
- `NEXTAUTH_URL`: Application URL (e.g., `http://localhost:3000` or `https://your-app.vercel.app`)
- `NEXT_PUBLIC_APP_URL`: Same as `NEXTAUTH_URL`
- `GOOGLE_CLIENT_ID`: Google OAuth Client ID
- `GOOGLE_CLIENT_SECRET`: Google OAuth Client Secret

### 2. Database
- `MONGODB_URI`: MongoDB Atlas connection string

### 3. AI Services
- `OPENROUTER_API_KEY`: OpenRouter API Key
- `OPENROUTER_MODEL`: Model identifier (recommended: `openrouter/free`)
- `GENERATIVE_AI_KEY` *(optional)*: Google AI Studio (Gemini) API Key

### 4. Media & Notifications
- `CLOUDINARY_CLOUD_NAME`: Cloudinary cloud name
- `CLOUDINARY_API_KEY`: Cloudinary API Key (with `create` / upload permissions)
- `CLOUDINARY_API_SECRET`: Cloudinary API Secret
- `RESEND_API_KEY`: Resend API Key for verification & reset emails
- `NEXT_PUBLIC_ONESIGNAL_APP_ID`: OneSignal App ID
- `ONESIGNAL_REST_API_KEY`: OneSignal REST API Key

---

## 🚀 Local Setup & Deployment

### Local Development
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### Scripts
- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run start` — Start built app
- `npm run lint` — Run ESLint

### Vercel Deployment Notes
1. Push repository to GitHub and import into Vercel.
2. Add all required `.env` variables in **Vercel → Settings → Environment Variables** and redeploy.
3. Update Google Cloud Console OAuth redirect URI to `https://your-app.vercel.app/api/auth/callback/google`.
4. Ensure MongoDB Atlas Network Access allows connections from Vercel.

---

Developed with ❤️ by Sarthak Shastrakar.
