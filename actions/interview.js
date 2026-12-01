"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { runAI } from "@/lib/ai-service";
import { mockInterviews, industryMap } from "@/data/mock-interviews";
import dbConnect from "@/lib/mongoose";
import User from "@/models/User";
import Assessment from "@/models/Assessment";

function resolveIndustryCategory(industry = "") {
  const key = industry.toLowerCase().trim();
  if (industryMap[key]) return industryMap[key];
  if (key.includes("tech") || key.includes("software") || key.includes("telecom")) return "tech";
  if (key.includes("financ") || key.includes("bank")) return "finance";
  return "behavioral";
}

function getMockData(industryId, type = "technical", count = 5) {
  const category = resolveIndustryCategory(industryId);
  const source =
    type === "behavioral"
      ? mockInterviews.behavioralStar
      : mockInterviews[category] || mockInterviews.tech;
  const shuffled = [...source].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

function normalizeEvaluation(raw) {
  const scores = raw?.scores || {};
  const analysis = raw?.analysis || {};
  return {
    scores: {
      situation: Number(scores.situation) || 3,
      task: Number(scores.task) || 3,
      action: Number(scores.action) || 3,
      result: Number(scores.result) || 3,
    },
    overallScore: Number.isFinite(Number(raw?.overallScore)) ? Number(raw.overallScore) : 70,
    feedback: raw?.feedback || "Good structured response. Add specific metrics to make your impact clearer.",
    analysis: {
      situation: analysis.situation || "Context provided.",
      task: analysis.task || "Responsibility outlined.",
      action: analysis.action || "Steps described.",
      result: analysis.result || "Outcome mentioned.",
    },
    missingKeywords: Array.isArray(raw?.missingKeywords) ? raw.missingKeywords : [],
  };
}

export async function smartInterview({ type = "technical", options = {}, answers = null }) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await dbConnect();
  const user = await User.findById(session.user.id, { industry: 1, subIndustry: 1, skills: 1 }).lean();
  if (!user) throw new Error("User not found");

  try {
    if (answers) {
      const prompt = `Input: Q&A:${JSON.stringify(answers)}, Industry:${user.industry || "Technology"}. Task: Evaluate using STAR method (0-5 per category, 0-100 overall). Output ONLY valid JSON matching: {"scores":{"situation":4,"task":4,"action":4,"result":3},"overallScore":75,"feedback":"Concise 1-2 sentence feedback.","analysis":{"situation":"Clear context.","task":"Defined goal.","action":"Active steps.","result":"Quantify outcome more."},"missingKeywords":["Ownership","Metrics","Impact"]}`;
      try {
        const res = await runAI(prompt, "Evaluate Interview Answers", { maxTokens: 900, retryCount: 2 });
        return normalizeEvaluation(res);
      } catch (error) {
        console.error("AI Evaluation failed:", error);
        return normalizeEvaluation({
          scores: { situation: 4, task: 4, action: 4, result: 3 },
          overallScore: 75,
          feedback: "Good response. Try to add more specific metrics to your results.",
          analysis: { situation: "Clear", task: "Defined", action: "Active", result: "Presented" },
          missingKeywords: [],
        });
      }
    } else {
      const isBehavioral = type === "behavioral";
      const flavor = options.flavor || "General";
      const difficulty = options.difficulty || "Intermediate";
      const requestedCount = Math.min(Math.max(Number(options.count) || 5, 1), 20);
      const techStack =
        options.techStack ||
        (user.skills?.length ? user.skills.join(", ") : null) ||
        user.subIndustry ||
        user.industry ||
        "Software Engineering";

      const prompt = isBehavioral
        ? `Industry: ${user.industry || "Technology"} (${user.subIndustry || "General"}), Culture: ${flavor}, Difficulty: ${difficulty}. Generate ${requestedCount} STAR behavioral interview questions. Output ONLY valid JSON: {"questions":[{"question":"Tell me about a time you solved a difficult problem under a tight deadline.","category":"Problem Solving","description":"Focus on root cause, trade-offs, and measurable impact."}]}`
        : `TechStack: ${techStack}, Industry: ${user.industry || "Technology"}, Difficulty: ${difficulty}, Count: ${requestedCount}, Culture: ${flavor}. Generate ${requestedCount} technical MCQs. Output ONLY valid JSON: {"questions":[{"question":"What is a closure in JavaScript?","options":["A function bundled with its lexical environment","A closed network socket","A CSS layout rule","A SQL transaction"],"correctAnswer":"A function bundled with its lexical environment","explanation":"Closures allow inner functions to retain access to outer scope variables."}]}`;

      const maxTokens = isBehavioral
        ? Math.min(Math.max(requestedCount * 180, 1200), 4000)
        : Math.min(Math.max(requestedCount * 300, 1800), 6000);

      try {
        const result = await runAI(prompt, "Generate Interview Questions", { maxTokens, retryCount: 2 });
        const rawList = Array.isArray(result)
          ? result
          : result?.questions || result?.behavioralQuestions || result?.items;

        if (!Array.isArray(rawList) || rawList.length === 0) {
          throw new Error("AI did not return a questions array");
        }

        const validQuestions = rawList.filter((q) => {
          if (!q?.question || typeof q.question !== "string") return false;
          if (isBehavioral) return true;
          return Array.isArray(q.options) && q.options.length >= 2 && typeof q.correctAnswer === "string";
        });

        if (validQuestions.length === 0) {
          throw new Error("AI returned malformed question items");
        }

        return validQuestions;
      } catch (error) {
        console.warn("AI Generation failed, using Mock Fallback:", error.message);
        return getMockData(user.industry, type, requestedCount);
      }
    }
  } catch (error) {
    console.error("Critical Interview Error:", error);
    throw new Error(`Interview system error: ${error?.message || "Internal error"}`);
  }
}

export async function generateQuestions(type = "technical", options = {}) {
  return await smartInterview({ type, options });
}

export async function generateQuiz() {
  return await generateQuestions("technical");
}

export async function evaluateSTARResponse(question, answer) {
  return await smartInterview({ answers: [{ question, answer }] });
}

export async function saveQuizResult(questions, answers, score, category = "Technical") {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Unauthorized");

  await dbConnect();
  const user = await User.findById(session.user.id).lean();
  if (!user) throw new Error("User not found");

  const isTechnical = category === "Technical";

  const questionResults = questions.map((q, index) => {
    if (isTechnical) {
      return {
        question: q.question,
        answer: q.correctAnswer,
        userAnswer: answers[index],
        isCorrect: q.correctAnswer === answers[index],
        explanation: q.explanation,
      };
    } else {
      return {
        question: q.question,
        userAnswer: answers[index]?.answer || "",
        evaluation: normalizeEvaluation(answers[index]?.evaluation),
      };
    }
  });

  let improvementTip = null;

  if (isTechnical) {
    const wrongAnswers = questionResults.filter((q) => !q.isCorrect);
    if (wrongAnswers.length > 0) {
      const wrongText = wrongAnswers.map((q) => `Q: ${q.question}, Correct: ${q.answer}, User: ${q.userAnswer}`).join("\n");
      const prompt = `Input: Wrong:${wrongText}, Industry:${user.industry || "Technology"}. Task: Give 1-2 sentence encouraging improvement tip. Rules: plain text only.`;
      try {
        improvementTip = await runAI(prompt, "Generate Improvement Tip", { maxTokens: 150, retryCount: 1, isText: true });
      } catch (error) {
        console.error("Error generating improvement tip:", error);
      }
    }
  } else {
    improvementTip = "Focus on quantifying your results and clarifying your specific actions using the STAR method.";
  }

  try {
    const assessment = await Assessment.create({ userId: user._id, quizScore: score, questions: questionResults, category, improvementTip });
    revalidatePath("/interviewprep");
    const serialized = JSON.parse(JSON.stringify(assessment.toObject()));
    return { ...serialized, id: serialized._id.toString() };
  } catch (error) {
    console.error("Error saving quiz result:", error);
    throw new Error("Failed to save quiz result");
  }
}

export async function getAssessments() {
  const session = await auth();
  if (!session?.user?.id) return [];

  await dbConnect();
  const user = await User.findById(session.user.id).lean();
  if (!user) throw new Error("User not found");

  try {
    const assessments = await Assessment.find({ userId: user._id }).sort({ createdAt: -1 }).lean();
    const serialized = JSON.parse(JSON.stringify(assessments));
    return serialized.map((a) => ({ ...a, id: a._id.toString() }));
  } catch (error) {
    console.error("Error fetching assessments:", error);
    throw new Error("Failed to fetch assessments");
  }
}
