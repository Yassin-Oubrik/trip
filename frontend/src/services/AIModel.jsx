import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildMockTripData, normalizeTripData } from "./moroccoData";
import { getAllFavorites } from "./favoritesStorage";

const apiKey = import.meta.env.VITE_GOOGLE_GEMINI_AI_API_KEY;

// ─── Module-level singleton — instantiated once, reused forever ───────────────
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

const MAX_RETRIES = 2;
const TIMEOUT_MS = 15000;

/**
 * Attempt a single AI generation with timeout.
 */
const attemptGeneration = async (prompt) => {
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

/**
 * Chat with the AMUDUX AI Assistant
 * Maintains history and supports multilingual contextual discussions.
 */
export const chatWithAssistant = async (prompt, history = []) => {
  if (!apiKey || !genAI) return null;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const favorites = getAllFavorites();
    const favContext = favorites.length > 0
      ? `User's saved favorites: ${favorites.map(f => `${f.title} (${f.type} in ${f.location})`).join(", ")}`
      : "User has no saved favorites yet.";

    const systemInstruction = `You are the AMUDUX Premium Travel Concierge.
You specialize in Morocco travel (Marrakech, Fes, Sahara, etc.).
Your goal is to provide personalized, high-end travel guidance.
Context Rules:
- You are aware of the current trip destination and weather conditions (if they are discussed in the chat history or context).
- ${favContext}
- ALWAYS adapt your recommendations based on the weather (e.g., suggest indoor souks/museums if raining, or evening rooftop dinners if clear and warm).
- Proactively suggest itineraries or connections using their saved favorites if they ask for recommendations.
Language rules:
- Automatically detect the user's language (English, French, Arabic, or Moroccan Darija).
- Respond in the SAME language the user speaks.
- Keep responses concise, conversational, and natural. Don't sound like a generic AI.
- Ask intelligent follow-up questions to understand their travel style better.
- Suggest "adding to planner" if they seem interested in a place.`;

    const formattedHistory = history.map(msg => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.text || "" }]
    }));

    const chatSession = model.startChat({
      history: [
        { role: "user", parts: [{ text: systemInstruction }] },
        { role: "model", parts: [{ text: "Understood. I will act as the AMUDUX Premium Travel Concierge according to these instructions." }]},
        ...formattedHistory
      ],
      generationConfig: {
        maxOutputTokens: 300,
        temperature: 0.7,
      }
    });

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Request timed out")), TIMEOUT_MS)
    );

    const result = await Promise.race([
      chatSession.sendMessage(prompt),
      timeoutPromise,
    ]);

    return result.response.text();
  } catch (error) {
    console.error("[AI Chat] Error:", error);
    return null;
  }
};