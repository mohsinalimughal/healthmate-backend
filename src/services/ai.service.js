// src/services/ai.service.js
import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

// Keep the SAME exported function name used by your routes
// (insights.routes.js imports analyzeReportMock). Now it calls Gemini for real.
export async function analyzeReportMock({ fileUrl }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    // fall back to a friendly message if key missing
    return {
      summaryEn: "Gemini API key not configured yet.",
      summaryUr: "Gemini API key abhi configure nahin kiya gaya.",
      flags: [],
      doctorQuestions: [],
      nutritionTips: [],
      disclaimer: "AI is for understanding only, not medical advice."
    };
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  // Fast + cheap; switch to "gemini-1.5-pro" if you want deeper reasoning
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });

  async function listModels() {
  const key = process.env.GEMINI_API_KEY;
  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models?key=" + key
  );
  const data = await res.json();
  console.log("\n=== Gemini Models ===");
  console.log(data.models?.map(m => m.name));
  console.log("=====================\n");
}

listModels(); // <- run once for testing

  // ---- Load file bytes (local /uploads OR remote URL like Cloudinary) ----
  const { bytesB64, mime } = await loadFileAsBase64(fileUrl);

  // ---- System-style instruction ----
  const system = `
You are HealthMate assistant. Summarize the user's medical report in plain language.
Return STRICT JSON only with this schema:
{
  "summaryEn": string,          // English summary for a layperson
  "summaryUr": string,          // Roman Urdu version of the summary
  "flags": string[],            // bullet points: out-of-range findings, warnings
  "doctorQuestions": string[],  // 2-6 good questions to ask a doctor
  "nutritionTips": string[],    // 2-6 general lifestyle/diet tips (non-prescriptive)
  "disclaimer": string          // short safety disclaimer
}
Rules:
- No markdown. No extra text. Respond with ONLY valid JSON.
- If the file is low quality or unreadable, say so in summaryEn/summaryUr and keep arrays empty.
`;

  // Build the parts for Gemini input
  const parts = [{ text: system }];
  if (bytesB64 && mime) {
    parts.push({
      inlineData: { data: bytesB64, mimeType: mime }
    });
  } else {
    // If we couldn't fetch bytes, still ask the model to give generic guidance
    parts.push({
      text: `Note: could not load file bytes from ${fileUrl}. Provide general safe guidance and a placeholder summary.`
    });
  }

  const resp = await model.generateContent({ contents: [{ role: "user", parts }] });
  const raw = resp.response?.text?.() || "";

  // ---- Robust JSON parse (strip fencing if any) ----
  const parsed = safeParseJson(raw);

  // Fill defaults to avoid frontend crashes
  return {
    summaryEn: parsed.summaryEn || "Summary unavailable.",
    summaryUr: parsed.summaryUr || "Summary Roman Urdu mein dastiyab nahin.",
    flags: Array.isArray(parsed.flags) ? parsed.flags : [],
    doctorQuestions: Array.isArray(parsed.doctorQuestions) ? parsed.doctorQuestions : [],
    nutritionTips: Array.isArray(parsed.nutritionTips) ? parsed.nutritionTips : [],
    disclaimer: parsed.disclaimer || "AI is for understanding only, not medical advice."
  };
}

// ----------------- helpers -----------------

function safeParseJson(s) {
  const trimmed = s.trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "");
  try { return JSON.parse(trimmed); } catch { return {}; }
}

async function loadFileAsBase64(fileUrl) {
  try {
    // Detect local /uploads path vs remote URL
    if (/^https?:\/\//i.test(fileUrl)) {
      // Remote (e.g., Cloudinary)
      const res = await fetch(fileUrl);
      if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      const mime = res.headers.get("content-type") || guessMimeFromName(fileUrl);
      return { bytesB64: buf.toString("base64"), mime };
    } else {
      // Local dev upload (served at /uploads/...)
      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const uploadsDir = path.resolve(__dirname, "../../uploads");

      // fileUrl might look like "/uploads/abc123.pdf" → take basename
      const filename = path.basename(fileUrl);
      const full = path.join(uploadsDir, filename);
      const buf = await fs.readFile(full);
      const mime = guessMimeFromName(filename);
      return { bytesB64: buf.toString("base64"), mime };
    }
  } catch (e) {
    console.error("loadFileAsBase64 error:", e.message);
    return { bytesB64: null, mime: null };
  }
}

function guessMimeFromName(name = "") {
  const lower = name.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".heic")) return "image/heic";
  return "application/octet-stream";
}
