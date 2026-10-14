import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";

// ── OpenRouter Client (Fallback) ─────────────────────────────────────────────
const ai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  defaultHeaders: {
    "HTTP-Referer": "https://levora.app",
    "X-Title": "Levora",
  },
});

let lastCallTime = 0;
const MIN_DELAY = 1000;

async function wait() {
  const now = Date.now();
  const diff = now - lastCallTime;
  if (diff < MIN_DELAY) {
    await new Promise((resolve) => setTimeout(resolve, MIN_DELAY - diff));
  }
  lastCallTime = Date.now();
}

/**
 * Repair truncated JSON by closing any unclosed brackets/braces.
 * This handles cases where the AI hits a token limit mid-response.
 */
function repairJson(text) {
  // Strip any trailing incomplete key-value (e.g. , "key": ← no value)
  let cleaned = text.replace(/,\s*"[^"]*"\s*:\s*$/, "");
  // Also strip trailing comma before closing
  cleaned = cleaned.replace(/,\s*$/, "");

  const opens = [];
  for (const ch of cleaned) {
    if (ch === "{" || ch === "[") opens.push(ch);
    else if (ch === "}" || ch === "]") opens.pop();
  }
  // Close in reverse order
  for (let i = opens.length - 1; i >= 0; i--) {
    cleaned += opens[i] === "{" ? "}" : "]";
  }
  return cleaned;
}

/**
 * Unified AI Service Layer
 * Priority 1: Google Gemini (Free Tier via GENERATIVE_AI_KEY / GEMINI_API_KEY)
 * Priority 2: OpenRouter (Fallback)
 */
export async function runAI(task, data, options = {}) {
  const {
    maxTokens = 800,
    retryCount = 3,
    isText = false,
    model = process.env.OPENROUTER_MODEL || "openrouter/free",
    system = "You are a senior career coach and resume expert. Be concise, professional, and metrics-oriented."
  } = options;

  const geminiKey = process.env.GENERATIVE_AI_KEY || process.env.GEMINI_API_KEY;

  // ── Strategy 1: Google Gemini Direct (100% Free Tier) ──────────────────────
  if (geminiKey) {
    try {
      const genAI = new GoogleGenerativeAI(geminiKey);
      const geminiModel = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        generationConfig: {
          // Use 8192 (Gemini 1.5 Flash max) to prevent truncation on large JSON
          maxOutputTokens: Math.min(maxTokens, 8192),
          temperature: 0.4,
          responseMimeType: isText ? "text/plain" : "application/json",
        },
        systemInstruction: system,
      });

      const prompt = `Data: ${data}\nTask: ${task}`;
      const result = await geminiModel.generateContent(prompt);
      const text = result.response.text().trim();

      if (isText) return text;

      // Extract JSON block first, then repair if truncated
      const jsonMatch = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      let jsonText = jsonMatch ? jsonMatch[0] : text;
      try {
        return JSON.parse(jsonText);
      } catch {
        console.warn("[Gemini] JSON parse failed, attempting repair...");
        return JSON.parse(repairJson(jsonText));
      }
    } catch (geminiError) {
      console.warn("[Gemini API Error]:", geminiError.message);
      console.warn("[AI Service] Falling back to OpenRouter...");
    }
  }

  // ── Strategy 2: OpenRouter ───────────────────────────────────────────────────
  let attempt = 0;
  let currentMaxTokens = maxTokens;

  while (attempt < retryCount) {
    try {
      await wait();

      const jsonInstruction = isText
        ? "Plain text only."
        : "Output JSON ONLY. No markdown blocks.";

      const messages = [
        { role: "system", content: `${system}\n${jsonInstruction}` },
        { role: "user", content: `Data: ${data}\nTask: ${task}` }
      ];

      const response = await ai.chat.completions.create({
        model,
        messages,
        max_tokens: currentMaxTokens,
        temperature: 0.4,
      });

      const rawMsg = response.choices?.[0]?.message;
      let text = (rawMsg?.content || rawMsg?.reasoning || "").trim();

      if (!text) {
        throw new Error("AI returned empty content");
      }

      if (isText) return text;

      // Robust JSON extraction
      const jsonMatch = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
      if (jsonMatch) {
        text = jsonMatch[0];
      }

      try {
        return JSON.parse(text);
      } catch (parseError) {
        // Attempt to repair truncated JSON before giving up
        try {
          console.warn("[OpenRouter] JSON parse failed, attempting repair...");
          return JSON.parse(repairJson(text));
        } catch {
          console.error("Manual JSON Parse Failed (even after repair), raw text:", text);
          throw new Error("AI returned invalid JSON structure.");
        }
      }
    } catch (error) {
      attempt++;
      console.error(`AI Call Attempt ${attempt} failed:`, error.message);

      // Auto-adapt if OpenRouter credit limit requires fewer tokens
      const affordMatch = error.message.match(/can only afford (\d+)/i);
      if (affordMatch && affordMatch[1]) {
        const affordable = parseInt(affordMatch[1], 10);
        currentMaxTokens = Math.max(500, Math.floor(affordable * 0.95));
        console.log(`[AI Service] Auto-adjusting max_tokens to ${currentMaxTokens} based on account balance.`);
      }

      if (attempt >= retryCount) {
        throw new Error("AI service currently unavailable. Triggering fallback...");
      }

      await new Promise((r) => setTimeout(r, 1500));
    }
  }
}
