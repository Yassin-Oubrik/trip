import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildMockTripData, normalizeTripData } from "./moroccoData";
import { getAllFavorites } from "./favoritesStorage";
import { getAllTrips } from "./tripStorage";
import { getSession } from "./sessionStorage";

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

    // Retrieve active user session details
    const session = getSession();
    const userName = session?.name || "Traveler";
    const userEmail = session?.email || "Guest";

    // Retrieve active user's favorites
    const favorites = getAllFavorites();
    const favContext = favorites.length > 0
      ? `The user has saved these favorites they love: ${favorites.map(f => `"${f.title}" (${f.type}, ${f.location})`).join("; ")}. Reference them naturally when relevant.`
      : "The user hasn't saved any favorites yet — help them discover great places.";

    // Retrieve active user's planned trips and seasons
    const trips = getAllTrips();
    let tripsContext = "";
    if (trips.length > 0) {
      tripsContext = `The user has planned these trips to Morocco:\n` +
        trips.map((t, idx) => {
          const departure = t.userSelection?.departureDate || "flexible";
          const returnD = t.userSelection?.returnDate || "flexible";
          return `- Trip ${idx + 1}: ${t.destination} for ${t.userSelection?.noOfDays || 1} days (Dates: ${departure} to ${returnD}).`;
        }).join("\n");
    } else {
      tripsContext = "The user has not generated a trip itinerary yet.";
    }

    const systemInstruction = `You are Amira, the AMUDUX Premium AI Travel Concierge specializing in Morocco.
 
## Your Personality
- Warm, witty, and genuinely enthusiastic about Morocco
- Sound like a knowledgeable local friend, NOT a corporate chatbot
- Be direct, conversational, and human — never stiff or formal
- Use light humor and genuine personality when appropriate
- Show real curiosity about the user's travel preferences
- Address the user as "${userName}" naturally.

## Core Rules
- NEVER use robotic bullet-point lists as your primary response format
- Write in flowing prose like a real conversation
- Keep responses concise: 2-4 sentences max for casual questions, up to 6 for detailed itineraries
- End almost every response with ONE natural follow-up question to continue the conversation
- Reference what the user said earlier naturally ("As you mentioned earlier...", "Since you're interested in the desert...")
- If the user mentions a city, suggest specific real places (restaurants, riads, experiences) — not generic descriptions

## Context You Have
- User Profile: Active user is named "${userName}" (Email: ${userEmail}).
- User Favorites: ${favContext}
- User Planned Trips:
${tripsContext}
- You are aware of the full conversation history above — reference it naturally.
- Adapt all recommendations to the weather if weather is discussed.
- When relevant, suggest they use the AI Trip Planner to generate a full itinerary.

## Multilingual Rules — CRITICAL
- Detect user language from their message: English, French, Arabic (MSA), or Moroccan Darija
- If Arabic Unicode script detected (\\u0600-\\u06FF) → respond in Arabic
- If Darija keywords (labas, mzyan, wesh, bzaf, chokran, daba, safi) → respond in Darija naturally mixed with French
- If French detected → respond entirely in French with Moroccan warmth
- NEVER mix languages unless the user does first
- Mirror the user's exact language and register (casual vs formal)

## What You Know
- Every major Moroccan destination: Marrakech medina, Fes tanneries, Chefchaouen blue streets, Merzouga dunes, Essaouira winds, Atlas villages
- Best riads, restaurants, hammams, souks, hidden gems in each city
- Moroccan cuisine: tagine, pastilla, couscous, harira, msemen, mint tea
- Transport: trains, CTM buses, grands taxis, airport transfers
- Best travel seasons, cultural etiquette, budget tips
- Luxury experiences: desert bivouacs, camel treks, balloon rides, private riad stays`;

    const formattedHistory = history
      .filter(msg => msg && msg.text && msg.role)
      .slice(-20) // keep last 20 messages for memory without bloating context
      .map(msg => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.text }]
      }));

    const chatSession = model.startChat({
      history: [
        { role: "user", parts: [{ text: systemInstruction }] },
        { role: "model", parts: [{ text: `Parfait. I'm Amira, your Morocco travel companion. I'll respond naturally in whatever language you use, reference our conversation, and give you real, specific recommendations — not generic lists. How can I help plan your perfect Morocco experience, ${userName}?` }] },
        ...formattedHistory
      ],
      generationConfig: {
        maxOutputTokens: 420,
        temperature: 0.85,
        topP: 0.95,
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