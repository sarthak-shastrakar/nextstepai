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
 * Returns true if text looks like a filled JSON (has real values, not template placeholders).
 * Template placeholders look like: <number>, <INR>, <role name>, "POSITIVE" | "NEUTRAL", etc.
 */
function isTemplatePlaceholder(text) {
  return (
    /<\w[\w\s]*>/.test(text) ||          // <number>, <INR annual>, <role name>
    /"\w+" \| "\w+"/.test(text) ||       // "POSITIVE" | "NEUTRAL" | "NEGATIVE"
    /: <\d/.test(text)                   // : <0-100>
  );
}

/**
 * Find the LAST valid non-template JSON object in a text block.
 * Some thinking models echo the prompt schema first, then produce actual data.
 */
function extractBestJson(text) {
  // Find all {...} blocks
  const matches = [];
  let depth = 0, start = -1;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (text[i] === '}') {
      depth--;
      if (depth === 0 && start !== -1) {
        matches.push(text.slice(start, i + 1));
        start = -1;
      }
    }
  }

  // Try each block from last to first, skip template placeholders
  for (let i = matches.length - 1; i >= 0; i--) {
    const block = matches[i];
    if (isTemplatePlaceholder(block)) continue;
    try {
      return JSON.parse(block);
    } catch {
      try { return JSON.parse(repairJson(block)); } catch { continue; }
    }
  }
  return null;
}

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

      // Use extractBestJson which skips template placeholders echoed by thinking models
      const parsedGemini = extractBestJson(text);
      if (parsedGemini) return parsedGemini;

      console.warn("[Gemini] No valid JSON found in response");
      throw new Error("Gemini returned invalid JSON");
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
      let text = (rawMsg?.content || "").trim();

      // If content is empty or contains safety filter text, check if reasoning has valid JSON
      if (!text || text.includes("User Safety:")) {
        const reasoning = (rawMsg?.reasoning || "").trim();
        const jsonInReasoning = reasoning.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
        if (jsonInReasoning) {
          text = jsonInReasoning[0];
        } else if (!text) {
          text = reasoning;
        }
      }

      if (!text || text.includes("User Safety: safe")) {
        throw new Error("AI returned safety text or empty content");
      }

      if (isText) return text;

      // Use extractBestJson which skips template placeholders echoed by thinking models
      const parsed = extractBestJson(text);
      if (parsed) return parsed;

      console.error("Manual JSON Parse Failed (even after extractBestJson), raw text:", text.slice(0, 400));
      throw new Error("AI returned invalid JSON structure.");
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
