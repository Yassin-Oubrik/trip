import { buildMockTripData, normalizeTripData } from "./moroccoData";
import { getAllFavorites } from "./favoritesStorage";

// Use OpenRouter API key, fallback to existing Gemini key if needed
const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY || import.meta.env.VITE_GOOGLE_GEMINI_AI_API_KEY;
const defaultModel = import.meta.env.VITE_OPENROUTER_MODEL || "google/gemini-2.5-pro";

const MAX_RETRIES = 2;
const TIMEOUT_MS = 15000;

/**
 * Attempt a single AI generation with timeout using OpenRouter.
 */
const attemptGeneration = async (prompt) => {
  const requestBody = {
    model: defaultModel,
    messages: [
      { role: "user", content: prompt }
    ],
    response_format: { type: "json_object" }
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": window.location.origin || "http://localhost",
        "X-Title": "AMUDUX",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`OpenRouter API Error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "{}";
    
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
    return parsed;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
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
 * Chat with the AMUDUX AI Assistant via OpenRouter
 * Maintains history and supports multilingual contextual discussions.
 */
export const chatWithAssistant = async (prompt, history = []) => {
  if (!apiKey) return null;

  try {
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
- YOU MUST RESPOND IN FRENCH AT ALL TIMES, REGARDLESS OF THE LANGUAGE THE USER SPEAKS.
- Keep responses concise, conversational, and natural. Don't sound like a generic AI.
- Ask intelligent follow-up questions to understand their travel style better.
- Suggest "adding to planner" if they seem interested in a place.`;

    const formattedHistory = history.map(msg => ({
      role: msg.role === "assistant" ? "assistant" : "user",
      content: msg.text || ""
    }));

    const messages = [
      { role: "system", content: systemInstruction },
      { role: "assistant", content: "Understood. I will act as the AMUDUX Premium Travel Concierge according to these instructions." },
      ...formattedHistory,
      { role: "user", content: prompt }
    ];

    const requestBody = {
      model: defaultModel,
      messages: messages,
      temperature: 0.7,
      max_tokens: 300,
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": window.location.origin || "http://localhost",
        "X-Title": "AMUDUX",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`OpenRouter API Error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || null;
  } catch (error) {
    console.error("[AI Chat] Error:", error);
    return null;
  }
};