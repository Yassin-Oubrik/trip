import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildMockTripData, normalizeTripData } from "./moroccoData";

const apiKey = import.meta.env.VITE_GOOGLE_GEMINI_AI_API_KEY;

const MAX_RETRIES = 2;
const TIMEOUT_MS = 15000;

/**
 * Attempt a single AI generation with timeout.
 */
const attemptGeneration = async (prompt) => {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new Error("Request timed out")), TIMEOUT_MS)
  );
  const result = await Promise.race([
    model.generateContent(prompt),
    timeoutPromise,
  ]);

  const text = result?.response?.text?.() || "{}";
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = null;
  }
  return parsed;
};

/**
 * Generate trip data with retry logic and guaranteed fallback.
 * This function will NEVER throw — it always returns valid trip data.
 */
export const generateTripData = async ({
  prompt,
  location,
  noOfDays,
  traveler,
  budget,
}) => {
  // Safe defaults
  const safeLocation = (location || "Marrakech").trim();
  const safeDays = Number(noOfDays) > 0 ? String(Number(noOfDays)) : "3";
  const safeTraveler = traveler || "1 person";
  const safeBudget = budget || "Moderate";

  const fallbackArgs = {
    location: safeLocation,
    noOfDays: safeDays,
    traveler: safeTraveler,
    budget: safeBudget,
  };

  // If no API key, return mock immediately
  if (!apiKey) {
    console.info("[AI] No API key — using premium fallback data.");
    return buildMockTripData(safeLocation, safeDays, safeTraveler, safeBudget);
  }

  // Validate prompt
  if (!prompt) {
    return buildMockTripData(safeLocation, safeDays, safeTraveler, safeBudget);
  }

  // Retry loop with exponential backoff
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (attempt > 0) {
        const backoffMs = Math.min(1000 * Math.pow(2, attempt - 1), 4000);
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
        console.info(`[AI] Retry attempt ${attempt}/${MAX_RETRIES}...`);
      }

      const parsed = await attemptGeneration(prompt);

      if (parsed && typeof parsed === "object") {
        const normalized = normalizeTripData(parsed, fallbackArgs);
        if (
          normalized &&
          Array.isArray(normalized.hotel_options) &&
          normalized.hotel_options.length > 0 &&
          Array.isArray(normalized.itinerary) &&
          normalized.itinerary.length > 0
        ) {
          return normalized;
        }
      }
      // If parsed data is empty/invalid, continue to retry
    } catch (error) {
      console.warn(`[AI] Attempt ${attempt + 1} failed:`, error?.message);
    }
  }

  // All retries exhausted — return premium mock data
  console.info("[AI] All retries exhausted — using premium fallback data.");
  return buildMockTripData(safeLocation, safeDays, safeTraveler, safeBudget);
};