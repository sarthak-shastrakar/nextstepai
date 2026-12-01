"use server";

import { auth } from "@/lib/auth";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import IndustryInsight from "@/models/IndustryInsight";
import { runAI } from "@/lib/ai-service";

// ─── AI Wrapper ──────────────────────────────────────────────────────────────
// Uses runAI (OpenRouter → openrouter/free) for zero-cost AI generation.
// ─── Completeness Validator & Merger ─────────────────────────────────────────
function isInsightComplete(doc) {
  return Boolean(
    doc &&
      Array.isArray(doc.salaryRanges) && doc.salaryRanges.length > 0 &&
      doc.salaryByExperience?.fresher?.min > 0 &&
      Array.isArray(doc.topSkills) && doc.topSkills.length > 0 &&
      Array.isArray(doc.skillSalaryBoost) && doc.skillSalaryBoost.length > 0 &&
      Array.isArray(doc.topJobTitles) && doc.topJobTitles.length > 0 &&
      Array.isArray(doc.topCompanies) && doc.topCompanies.length > 0 &&
      Array.isArray(doc.keyTrends) && doc.keyTrends.length > 0 &&
      Array.isArray(doc.entryLevelTips) && doc.entryLevelTips.length > 0 &&
      Array.isArray(doc.switchTips) && doc.switchTips.length > 0 &&
      Array.isArray(doc.certifications) && doc.certifications.length > 0
  );
}

function fillMissingSections(aiData, user) {
  const def = getDefaultInsight(user);
  return {
    ...def,
    ...aiData,
    salaryRanges: aiData?.salaryRanges?.length ? aiData.salaryRanges : def.salaryRanges,
    salaryByExperience: aiData?.salaryByExperience?.fresher?.min ? aiData.salaryByExperience : def.salaryByExperience,
    hiringTrends: aiData?.hiringTrends ? aiData.hiringTrends : def.hiringTrends,
    topSkills: aiData?.topSkills?.length ? aiData.topSkills : def.topSkills,
    skillSalaryBoost: aiData?.skillSalaryBoost?.length ? aiData.skillSalaryBoost : def.skillSalaryBoost,
    topJobTitles: aiData?.topJobTitles?.length ? aiData.topJobTitles : def.topJobTitles,
    topCompanies: aiData?.topCompanies?.length ? aiData.topCompanies : def.topCompanies,
    keyTrends: aiData?.keyTrends?.length ? aiData.keyTrends : def.keyTrends,
    entryLevelTips: aiData?.entryLevelTips?.length ? aiData.entryLevelTips : def.entryLevelTips,
    switchTips: aiData?.switchTips?.length ? aiData.switchTips : def.switchTips,
    certifications: aiData?.certifications?.length ? aiData.certifications : def.certifications,
  };
}

// ─── AI Wrapper ──────────────────────────────────────────────────────────────
// Uses runAI (OpenRouter → openrouter/free) for zero-cost AI generation.
async function generateWithAI(prompt, userContext) {
  let lastResult = null;
  for (let i = 0; i < 2; i++) {
    const res = await runAI(prompt, userContext, {
      maxTokens: 2500,
      retryCount: 1,
      isText: false,
      system:
        "You are a professional career analyst for the Indian job market. Output complete JSON ONLY — no markdown, no extra text, no code fences.",
    });
    lastResult = res;
    if (isInsightComplete(res)) return res;
    console.warn(`[Industry Insights] Incomplete AI JSON on attempt ${i + 1}, retrying...`);
  }
  return lastResult;
}

// ─── Readiness Score Calculator ──────────────────────────────────────────────

function calcReadinessScore(user, topSkills = []) {
  let score = 0;

  // 40% — Skills match
  if (topSkills.length > 0 && user.skills?.length > 0) {
    const userSet = new Set(user.skills.map((s) => s.toLowerCase()));
    const matched = topSkills.filter((s) => userSet.has(s.toLowerCase())).length;
    score += Math.round((matched / topSkills.length) * 40);
  }

  // 30% — Experience level
  const expMap = { fresher: 10, junior: 20, mid: 28, senior: 30 };
  score += expMap[user.experience] ?? 10;

  // 30% — Profile completeness
  const checks = [
    !!user.name,
    !!user.email,
    !!user.industry,
    !!user.skills?.length,
    !!user.experience,
    !!user.bio,
    !!user.location,
    !!user.phone,
    !!user.username,
    user.profileCompleted,
  ];
  const completePct = checks.filter(Boolean).length / checks.length;
  score += Math.round(completePct * 30);

  return Math.min(score, 100);
}

// ─── AI Prompt Builder ───────────────────────────────────────────────────────

function buildPrompt(user) {
  const skillsList = user.skills?.join(", ") || "General skills";
  const expLabel =
    user.experience === "fresher"
      ? "0-1 year"
      : user.experience === "junior"
        ? "1-3 years"
        : user.experience === "mid"
          ? "3-6 years"
          : user.experience === "senior"
            ? "6+ years"
            : "Entry level";


  const today = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const currentYear = new Date().getFullYear();

  return `You are a career data analyst. Generate REAL, up-to-date ${currentYear} Indian job market data (as of ${today}) for the ${user.industry} industry (${user.subIndustry || "General"} sub-sector). The user has ${expLabel} experience and these skills: ${skillsList}.

Respond with ONLY a valid JSON object. No explanations, no markdown, no schema descriptions, no placeholder text.

Required JSON structure with EXAMPLE values showing the format (replace all values with real data):

{
  "marketOutlook": "POSITIVE",
  "growthRate": 18.5,
  "demandLevel": "HIGH",
  "salaryRanges": [
    {"role": "Software Engineer", "min": 500000, "max": 1200000, "median": 850000},
    {"role": "Senior Developer", "min": 1000000, "max": 2000000, "median": 1500000},
    {"role": "Tech Lead", "min": 1800000, "max": 3000000, "median": 2400000},
    {"role": "Product Manager", "min": 1500000, "max": 2800000, "median": 2000000},
    {"role": "Data Scientist", "min": 800000, "max": 1800000, "median": 1300000}
  ],
  "salaryByExperience": {
    "fresher": {"min": 350000, "max": 600000, "label": "0-1 year"},
    "junior": {"min": 600000, "max": 1100000, "label": "1-3 years"},
    "mid": {"min": 1100000, "max": 2000000, "label": "3-6 years"},
    "senior": {"min": 2000000, "max": 3500000, "label": "6+ years"}
  },
  "hiringTrends": {"remote": 35, "hybrid": 45, "onsite": 20},
  "topSkills": ["Skill One", "Skill Two", "Skill Three", "Skill Four", "Skill Five"],
  "skillSalaryBoost": [
    {"skill": "High Value Skill", "boostPercent": 25},
    {"skill": "Another Skill", "boostPercent": 18},
    {"skill": "Third Skill", "boostPercent": 20},
    {"skill": "Fourth Skill", "boostPercent": 15}
  ],
  "topJobTitles": ["Role One", "Role Two", "Role Three", "Role Four", "Role Five"],
  "topCompanies": [
    {"name": "Company Name", "role": "Job Title", "location": "City, India", "badge": "Hiring Now"},
    {"name": "Company B", "role": "Job Title", "location": "City, India", "badge": "Hiring Now"},
    {"name": "Company C", "role": "Job Title", "location": "City, India", "badge": "Hiring Now"},
    {"name": "Company D", "role": "Job Title", "location": "City, India", "badge": "Hiring Now"},
    {"name": "Company E", "role": "Job Title", "location": "City, India", "badge": "Hiring Now"}
  ],
  "keyTrends": ["Trend one", "Trend two", "Trend three", "Trend four", "Trend five"],
  "entryLevelTips": ["Tip one for freshers", "Tip two for freshers", "Tip three for freshers"],
  "switchTips": ["Career switch tip one", "Career switch tip two", "Career switch tip three"],
  "certifications": [
    {"name": "Certification Name", "provider": "Provider", "boostPercent": 25, "link": ""},
    {"name": "Second Cert", "provider": "Provider B", "boostPercent": 20, "link": ""},
    {"name": "Third Cert", "provider": "Provider C", "boostPercent": 18, "link": ""}
  ]
}

RULES (apply to actual data you generate, not the example above):
- All salaries must be real INR annual numbers (e.g. 600000 for 6 LPA). No strings, no placeholders.
- salaryRanges: exactly 5 real job roles common in ${user.industry} in India right now.
- hiringTrends: remote + hybrid + onsite must add to exactly 100.
- topSkills: 5 most in-demand skills for ${user.industry} in India as of ${today}.
- skillSalaryBoost: exactly 4 skills with realistic salary boost percentages.
- topJobTitles: exactly 5 most hired roles in ${user.industry} right now.
- topCompanies: exactly 5 real Indian or MNC companies actively hiring in ${user.industry}.
- keyTrends: exactly 5 real trends reshaping ${user.industry} in India.
- certifications: exactly 3 real certifications that boost salary in ${user.industry}.
- entryLevelTips and switchTips: exactly 3 actionable tips each.
- Output ONLY the JSON object. Nothing before or after it.`;
}

// ─── Default Fallback Generator (Guarantees zero-crash for new users) ─────────
function getDefaultInsight(user) {
  const ind = user.industry || "Technology";
  const sub = user.subIndustry || "General";
  return {
    marketOutlook: "POSITIVE",
    growthRate: 16.5,
    demandLevel: "HIGH",
    salaryRanges: [
      { role: `Junior ${sub} Specialist`, min: 450000, max: 750000, median: 600000 },
      { role: `${sub} Associate`, min: 700000, max: 1200000, median: 950000 },
      { role: `Senior ${sub} Professional`, min: 1200000, max: 2200000, median: 1650000 },
      { role: `${ind} Solutions Lead`, min: 2000000, max: 3200000, median: 2500000 },
      { role: `Principal ${ind} Specialist`, min: 3000000, max: 4800000, median: 3800000 },
    ],
    salaryByExperience: {
      fresher: { min: 400000, max: 650000, label: "0-1 year" },
      junior: { min: 650000, max: 1100000, label: "1-3 years" },
      mid: { min: 1100000, max: 2000000, label: "3-6 years" },
      senior: { min: 2000000, max: 3500000, label: "6+ years" },
    },
    hiringTrends: { remote: 35, hybrid: 45, onsite: 20 },
    topSkills: user.skills?.length >= 5 ? user.skills.slice(0, 5) : [
      ...(user.skills || []),
      "System Architecture",
      "Problem Solving",
      "Project Leadership",
      "Cloud Infrastructure",
      "Data Analysis",
    ].slice(0, 5),
    skillSalaryBoost: [
      { skill: user.skills?.[0] || "Advanced Problem Solving", boostPercent: 22 },
      { skill: "Cloud & DevOps Integration", boostPercent: 18 },
      { skill: "AI-Assisted Workflow", boostPercent: 25 },
      { skill: "Cross-Functional Leadership", boostPercent: 15 },
    ],
    skillsGap: [],
    topJobTitles: [
      `${sub} Specialist`,
      `Senior ${sub} Consultant`,
      `${ind} Solutions Architect`,
      `Lead ${sub} Engineer`,
      `Product Manager - ${ind}`,
    ],
    topCompanies: [
      { name: "Tata Consultancy Services", role: `${sub} Developer`, location: "Bengaluru, India", badge: "Hiring Now" },
      { name: "Infosys", role: `Senior ${sub} Specialist`, location: "Hyderabad, India", badge: "Hiring Now" },
      { name: "Wipro", role: `${ind} Analyst`, location: "Pune, India", badge: "Hiring Now" },
      { name: "Accenture India", role: `${sub} Lead`, location: "Gurugram, India", badge: "Hiring Now" },
      { name: "Microsoft India", role: "Cloud Solutions Partner", location: "Noida, India", badge: "Hiring Now" },
    ],
    keyTrends: [
      `Rapid adoption of generative AI tools across ${ind}`,
      "Shift towards hybrid & flexible work environments in top MNCs",
      `High surge in demand for specialized ${sub} professionals`,
      "Focus on automation, cost efficiency, and cloud scalability",
      "Rise in compensation packages for talent with cross-domain expertise",
    ],
    entryLevelTips: [
      "Build a portfolio showcasing 2-3 end-to-end practical projects",
      "Obtain fundamental industry certifications to stand out to ATS filters",
      "Network actively on LinkedIn with practitioners and hiring managers",
    ],
    switchTips: [
      "Highlight transferable problem-solving and domain skills on your resume",
      "Bridge your skill gaps with targeted practical case studies",
      "Target high-growth startups before transitioning to global enterprises",
    ],
    certifications: [
      { name: `Certified ${sub} Professional`, provider: "Global Industry Standard", boostPercent: 24, link: "" },
      { name: "Cloud Solutions Architect Associate", provider: "AWS / Google Cloud", boostPercent: 28, link: "" },
      { name: "Professional Agile & Scrum Master", provider: "Scrum.org", boostPercent: 18, link: "" },
    ],
  };
}

// ─── Main Server Action ───────────────────────────────────────────────────────

const SIX_MONTHS = 180 * 24 * 60 * 60 * 1000;
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

// ─── Same-Industry DB Fallback ───────────────────────────────────────────────
// If AI fails and user has no personal record, borrow a recent same-industry
// record from another user (strip all personal/userId fields before returning).
async function getSameIndustryFallback(user, currentUserId) {
  const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;
  try {
    const record = await IndustryInsight.findOne({
      industry: user.industry,
      userId: { $ne: currentUserId },
      lastGeneratedAt: { $gte: new Date(Date.now() - THIRTY_DAYS) },
    })
      .sort({ lastGeneratedAt: -1 })
      .lean();

    if (!record || !isInsightComplete(record)) return null;

    // Strip all personal fields — return only market data
    const {
      _id, userId, __v,
      lastGeneratedAt, lastManualRefreshAt, nextUpdate,
      createdAt, updatedAt,
      ...marketData
    } = record;

    return { ...marketData, _borrowedFromIndustry: true };
  } catch (err) {
    console.warn("[Industry Insights] Same-industry fallback query failed:", err.message);
    return null;
  }
}

function getLockInfo(doc) {
  if (!doc?.lastManualRefreshAt) {
    return { manualRefreshLocked: false, manualRefreshUnlockAt: null };
  }
  const elapsed = Date.now() - new Date(doc.lastManualRefreshAt).getTime();
  const locked = elapsed < SEVEN_DAYS;
  return {
    manualRefreshLocked: locked,
    manualRefreshUnlockAt: locked
      ? new Date(new Date(doc.lastManualRefreshAt).getTime() + SEVEN_DAYS)
      : null,
  };
}

function formatCachedResponse(user, existing, extra = {}) {
  const readinessScore = calcReadinessScore(user, existing.topSkills);
  const serialized = JSON.parse(JSON.stringify(existing));
  return {
    ...serialized,
    readinessScore,
    userSkills: user.skills || [],
    userExperience: user.experience,
    fromCache: true,
    ...getLockInfo(existing),
    daysAgo: existing.lastGeneratedAt
      ? Math.floor(
        (Date.now() - new Date(existing.lastGeneratedAt).getTime()) /
        (1000 * 60 * 60 * 24)
      )
      : 0,
    ...extra,
  };
}

export async function getIndustryInsights(forceRefresh = false) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await dbConnect();

  const user = await User.findById(session.user.id).lean();
  if (!user) throw new Error("User not found");
  if (!user.industry)
    throw new Error("Please complete your profile to view industry insights.");

  const userId = user._id;

  // ── Cache & 30-day manual refresh lock check ─────────────────────────────
  const existing = await IndustryInsight.findOne({ userId }).lean();

  if (forceRefresh && existing) {
    const lockInfo = getLockInfo(existing);
    if (lockInfo.manualRefreshLocked && isInsightComplete(existing)) {
      return formatCachedResponse(user, existing);
    }
  }

  const isExpired =
    !existing ||
    existing.industry !== user.industry ||
    (existing.subIndustry || "") !== (user.subIndustry || "") ||
    !existing.lastGeneratedAt ||
    !isInsightComplete(existing) ||
    Date.now() - new Date(existing.lastGeneratedAt).getTime() > SIX_MONTHS;

  if (existing && !isExpired && !forceRefresh) {
    return formatCachedResponse(user, existing);
  }
  const prompt = buildPrompt(user);
  const userContext = `Industry: ${user.industry}, SubIndustry: ${user.subIndustry || 'General'}, Skills: ${(user.skills || []).join(', ')}, Experience: ${user.experience || 'fresher'}`;

  let aiData;
  let usedFallback = false;
  try {
    aiData = await generateWithAI(prompt, userContext);
  } catch (err) {
    console.error("[Industry Insights] AI generation failed:", err.message);

    // Fallback 1: User ka apna purana DB record
    const existingFallback = existing || (await IndustryInsight.findOne({ userId }).lean());
    if (existingFallback && isInsightComplete(existingFallback)) {
      return formatCachedResponse(user, existingFallback, { aiError: true });
    }

    // Fallback 2: Doosre user ka same-industry ka recent record (market data only)
    const industryFallback = await getSameIndustryFallback(user, userId);
    if (industryFallback) {
      console.warn("[Industry Insights] Using same-industry borrowed data for:", user.industry);
      const readinessScore = calcReadinessScore(user, industryFallback.topSkills);
      return {
        ...industryFallback,
        readinessScore,
        userSkills: user.skills || [],
        userExperience: user.experience,
        fromCache: true,
        borrowedFromIndustry: true,
        aiError: true,
        manualRefreshLocked: false,
        manualRefreshUnlockAt: null,
        daysAgo: 0,
      };
    }

    // Fallback 3: Static hardcoded default (last resort)
    console.warn("[Industry Insights] Using static fallback data for new user:", user.industry);
    aiData = getDefaultInsight(user);
    usedFallback = true;
  }

  aiData = fillMissingSections(aiData, user);
  const now = new Date();

    // Normalize hiringTrends to sum to 100
    if (aiData.hiringTrends) {
      const ht = aiData.hiringTrends;
      const total = (ht.remote || 0) + (ht.hybrid || 0) + (ht.onsite || 0);
      if (total !== 100 && total > 0) {
        ht.remote = Math.round((ht.remote / total) * 100);
        ht.hybrid = Math.round((ht.hybrid / total) * 100);
        ht.onsite = 100 - ht.remote - ht.hybrid;
      }
    }

    const docPayload = {
      userId,
      industry: user.industry,
      subIndustry: user.subIndustry || "",
      marketOutlook: aiData.marketOutlook || "NEUTRAL",
      growthRate: aiData.growthRate || 0,
      demandLevel: aiData.demandLevel || "MEDIUM",
      salaryRanges: aiData.salaryRanges || [],
      salaryByExperience: aiData.salaryByExperience || {},
      hiringTrends: aiData.hiringTrends || { remote: 35, hybrid: 45, onsite: 20 },
      topSkills: aiData.topSkills || [],
      skillSalaryBoost: aiData.skillSalaryBoost || [],
      skillsGap: [],
      topJobTitles: aiData.topJobTitles || [],
      topCompanies: aiData.topCompanies || [],
      keyTrends: aiData.keyTrends || [],
      entryLevelTips: aiData.entryLevelTips || [],
      switchTips: aiData.switchTips || [],
      certifications: aiData.certifications || [],
      lastGeneratedAt: now,
      ...(forceRefresh && !usedFallback ? { lastManualRefreshAt: now } : {}),
      nextUpdate: new Date(Date.now() + SIX_MONTHS),
    };

    // ── Upsert: replace old data in MongoDB with fresh AI data ───────────────
    const saved = await IndustryInsight.findOneAndUpdate(
      { userId },
      { $set: docPayload },
      { upsert: true, returnDocument: "after" }
    ).lean();

    const readinessScore = calcReadinessScore(user, docPayload.topSkills);
    const serialized = JSON.parse(JSON.stringify(saved));

    return {
      ...serialized,
      readinessScore,
      userSkills: user.skills || [],
      userExperience: user.experience,
      fromCache: false,
      aiError: usedFallback,
      ...getLockInfo(saved),
      daysAgo: 0,
    };
  }
