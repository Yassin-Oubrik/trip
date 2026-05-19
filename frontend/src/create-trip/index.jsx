import { Input } from "@/components/ui/input";
import { AI_PROMPT, SelectBudgetOptions, SelectTravelList } from "@/constants/options";
import React, { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { generateTripData } from "@/services/AIModel";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MOROCCO_CITIES, buildMockTripData, getMoroccoImageByText } from "@/services/moroccoData";
import { getTripById, saveTrip, updateTripById } from "@/services/tripStorage";
import {
  BadgeDollarSign, Gem, Home, Loader2,
  MapPin, Sparkles, User, Users, Wallet, Check, Zap, Globe,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const STEP_MESSAGES = [
  { text: "Analyzing your traveler profile", pct: 16, icon: "👤" },
  { text: "Designing premium Morocco route", pct: 32, icon: "🗺️" },
  { text: "Matching hotels, riads & experiences", pct: 50, icon: "🏨" },
  { text: "Crafting cinematic day-by-day plan", pct: 68, icon: "✨" },
  { text: "Finalizing AI itinerary", pct: 85, icon: "🤖" },
  { text: "Saving your premium journey", pct: 97, icon: "💾" },
];

const PREVIEW_CITIES = ["Marrakech", "Chefchaouen", "Merzouga", "Essaouira"];

const iconMap = {
  user: User, heart: Sparkles, home: Home,
  users: Users, wallet: Wallet, "badge-dollar-sign": BadgeDollarSign, gem: Gem,
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] } },
};
const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };

/* ── Premium Cinematic AI Loading Overlay ── */
function SkeletonCard({ progress, index }) {
  const isActive = progress > (index * 20) || progress > 80;
  return (
    <motion.div
      initial={{ opacity: 0, x: 40, filter: "blur(8px)" }}
      animate={isActive ? { opacity: 1, x: 0, filter: "blur(0px)" } : { opacity: 0, x: 40, filter: "blur(8px)" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="w-full max-w-[420px] ml-auto rounded-3xl border border-white/[0.08] bg-white/[0.02] p-5 backdrop-blur-md shadow-2xl relative overflow-hidden"
    >
      <motion.div
        className="absolute inset-0 z-0"
        style={{ background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.06) 50%, transparent 100%)" }}
        animate={{ x: ["-100%", "200%"] }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear", delay: index * 0.4 }}
      />
      <div className="relative z-10 flex items-center gap-4">
        <div className="h-12 w-12 rounded-2xl bg-white/10 animate-pulse border border-white/5" />
        <div className="space-y-2 flex-1">
          <div className="h-2 w-1/4 rounded-full bg-cyan-400/30" />
          <div className="h-3 w-2/3 rounded-full bg-white/10" />
        </div>
      </div>
      <div className="relative z-10 mt-5 space-y-2.5">
        <div className="h-1.5 w-full rounded-full bg-white/5" />
        <div className="h-1.5 w-5/6 rounded-full bg-white/5" />
        <div className="h-1.5 w-4/6 rounded-full bg-white/5" />
      </div>
    </motion.div>
  );
}

function AiLoadingOverlay({ step, progress }) {
  const [previewIdx, setPreviewIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setPreviewIdx(i => (i + 1) % PREVIEW_CITIES.length), 2600);
    return () => clearInterval(t);
  }, []);

  const previewCity = PREVIEW_CITIES[previewIdx];
  const previewImg = getMoroccoImageByText(previewCity);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
      className="fixed inset-0 z-[100] flex flex-col md:flex-row overflow-hidden bg-[#030407]"
    >
      {/* Background imagery spanning full screen */}
      <AnimatePresence mode="wait">
        <motion.div
          key={previewCity}
          initial={{ opacity: 0, scale: 1.1, filter: "blur(12px)" }}
          animate={{ opacity: 0.35, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, filter: "blur(8px)" }}
          transition={{ duration: 1.8, ease: "easeOut" }}
          className="absolute inset-0 pointer-events-none"
        >
          <img
            src={previewImg}
            alt=""
            className="h-full w-full object-cover"
            onError={e => { e.currentTarget.style.opacity = "0"; }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#030407] via-[#030407]/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030407] via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Ambient glow orbs */}
      <div className="pointer-events-none absolute top-0 left-0 h-[800px] w-[800px] -translate-x-1/2 -translate-y-1/4 rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[800px] w-[800px] translate-x-1/4 translate-y-1/4 rounded-full bg-purple-500/10 blur-[120px]" />

      {/* Left Panel: Progress & Status */}
      <div className="relative z-10 flex flex-1 flex-col justify-center px-8 md:px-16 lg:px-24">
        <div className="max-w-[480px]">
          {/* Icon cluster */}
          <div className="mb-10 relative w-20 h-20">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/[0.1] bg-gradient-to-br from-cyan-500/20 to-purple-500/20 shadow-2xl shadow-cyan-500/20 backdrop-blur-md">
              <motion.div
                animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.05, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Sparkles className="h-8 w-8 text-cyan-400" />
              </motion.div>
            </div>
            {/* Orbiting dots */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0"
            >
              <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]" />
            </motion.div>
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0"
            >
              <div className="absolute top-1/2 -right-1.5 -translate-y-1/2 h-2 w-2 rounded-full bg-purple-400 shadow-[0_0_12px_rgba(192,132,252,0.8)]" />
            </motion.div>
          </div>

          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-2"
          >
            Crafting Journey
          </motion.h2>
          
          <AnimatePresence mode="wait">
            <motion.p
              key={previewCity}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="text-lg text-cyan-400 font-medium"
            >
              Analyzing {previewCity} topography…
            </motion.p>
          </AnimatePresence>

          {/* Progress Section */}
          <div className="mt-12 w-full max-w-sm">
            <div className="flex justify-between text-xs text-muted-foreground/60 mb-3 font-medium tracking-wide uppercase">
              <span>System Status</span>
              <motion.span
                key={Math.round(progress)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-cyan-400/80 font-mono"
              >
                {Math.round(progress)}%
              </motion.span>
            </div>
            
            <div className="relative h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
              <motion.div
                className="absolute left-0 top-0 bottom-0 rounded-full"
                style={{
                  background: "linear-gradient(90deg, #06b6d4, #a855f7, #06b6d4)",
                  backgroundSize: "200% 100%",
                }}
                initial={{ width: "0%" }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
              <motion.div
                className="absolute inset-0 opacity-60"
                style={{
                  background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%)",
                  backgroundSize: "200% 100%",
                }}
                animate={{ backgroundPosition: ["200% 0", "-200% 0"] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              />
            </div>

            {/* Checklist */}
            <div className="mt-8 space-y-3">
              {STEP_MESSAGES.map((s, i) => {
                const done = progress > s.pct;
                const active = !done && progress >= (STEP_MESSAGES[i - 1]?.pct ?? 0);
                return (
                  <motion.div
                    key={s.text}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: done || active ? 1 : 0.3, x: 0 }}
                    transition={{ duration: 0.4 }}
                    className="flex items-center gap-3"
                  >
                    <div
                      className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border transition-all duration-500 ${
                        done
                          ? "border-cyan-400/60 bg-cyan-500/15 shadow-[0_0_10px_rgba(34,211,238,0.2)]"
                          : active
                          ? "border-white/20 bg-white/5"
                          : "border-white/5"
                      }`}
                    >
                      {done && <Check className="h-3.5 w-3.5 text-cyan-400" />}
                      {active && (
                        <motion.span
                          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                          transition={{ duration: 1, repeat: Infinity }}
                          className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                        />
                      )}
                    </div>
                    <span className="text-sm opacity-80">{s.icon}</span>
                    <span
                      className={`text-sm tracking-wide transition-colors duration-300 ${
                        done
                          ? "text-white"
                          : active
                          ? "text-white/80"
                          : "text-white/30"
                      }`}
                    >
                      {s.text}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel: Skeleton Animation */}
      <div className="relative z-10 hidden md:flex flex-1 flex-col justify-center px-12 pb-12 pt-16">
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-[0.15]">
          <motion.svg width="100%" height="80%" viewBox="0 0 400 400" preserveAspectRatio="none">
             <motion.path 
               d="M 50 350 C 150 200, 250 300, 350 50" 
               stroke="url(#route-gradient)" 
               strokeWidth="3" 
               fill="none" 
               strokeDasharray="1000"
               initial={{ strokeDashoffset: 1000 }}
               animate={{ strokeDashoffset: 0 }}
               transition={{ duration: 5, ease: "easeInOut", repeat: Infinity, repeatType: "mirror" }}
             />
             <defs>
               <linearGradient id="route-gradient" x1="0" y1="0" x2="1" y2="1">
                 <stop offset="0%" stopColor="#06b6d4" />
                 <stop offset="100%" stopColor="#a855f7" />
               </linearGradient>
             </defs>
          </motion.svg>
        </div>

        <div className="flex flex-col gap-5 relative z-10">
           <SkeletonCard progress={progress} index={1} />
           <SkeletonCard progress={progress} index={2} />
           <SkeletonCard progress={progress} index={3} />
           <SkeletonCard progress={progress} index={4} />
        </div>
      </div>
    </motion.div>
  );
}

/* ── Selection Card ── */
function SelectionCard({ selected, onClick, children }) {
  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`selection-card p-4 rounded-2xl cursor-pointer ${selected ? "selected" : ""}`}
    >
      {selected && (
        <motion.div
          layoutId="selection-check"
          className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500/20 border border-cyan-400/50 shadow-sm shadow-cyan-500/20"
        >
          <Check className="h-3 w-3 text-cyan-400" />
        </motion.div>
      )}
      {children}
    </motion.div>
  );
}

import { getDailyWeatherForTrip } from "@/services/weather";

function CreateTrip() {
  const [formData, setFormData] = useState({
    location: "",
    noOfDays: "",
    budget: "",
    traveler: "",
    departureDate: "",
    returnDate: "",
  });
  const [loading, setLoading] = useState(false);
  const [aiStep, setAiStep] = useState("");
  const [stepProgress, setStepProgress] = useState(0);
  const [searchParams] = useSearchParams();
  const editingTripId = searchParams.get("edit");
  const isSubmitting = useRef(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!editingTripId) return;
    try {
      const trip = getTripById(editingTripId);
      if (trip?.userSelection) {
        setFormData({
          location: trip.userSelection.location || "",
          noOfDays: trip.userSelection.noOfDays || "",
          budget: trip.userSelection.budget || "",
          traveler: trip.userSelection.traveler || "",
          departureDate: trip.userSelection.departureDate || "",
          returnDate: trip.userSelection.returnDate || "",
        });
      }
    } catch { /* silent */ }
  }, [editingTripId]);

  const handleInputChange = (name, value) => {
    setFormData((prev) => {
      const next = { ...prev, [name]: typeof value === "string" ? value : "" };
      
      // Auto-calculate dates in both directions
      if (name === "departureDate" && value && prev.noOfDays) {
        try {
          const d = new Date(value);
          const daysNum = Number(prev.noOfDays);
          if (daysNum > 0) {
            d.setDate(d.getDate() + daysNum - 1);
            next.returnDate = d.toISOString().split("T")[0];
          }
        } catch {}
      } else if (name === "noOfDays" && value && prev.departureDate) {
        try {
          const d = new Date(prev.departureDate);
          const daysNum = Number(value);
          if (daysNum > 0) {
            d.setDate(d.getDate() + daysNum - 1);
            next.returnDate = d.toISOString().split("T")[0];
          }
        } catch {}
      } else if (name === "returnDate" && value && prev.departureDate) {
        try {
          const start = new Date(prev.departureDate);
          const end = new Date(value);
          const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
          if (diff >= 1) {
            next.noOfDays = String(diff);
          }
        } catch {}
      }
      return next;
    });
  };

  const onGenerateTrip = async () => {
    if (isSubmitting.current || loading) return;
    const normalizedLocation = (formData.location || "").trim();
    const normalizedDays = Number(formData.noOfDays);
    if (!normalizedLocation || !normalizedDays || !formData.budget || !formData.traveler) {
      toast("Please fill all the details");
      return;
    }
    if (normalizedDays < 1 || normalizedDays > 14) {
      toast("Please choose 1–14 days for best itinerary quality.");
      return;
    }

    isSubmitting.current = true;
    setLoading(true);
    setStepProgress(0);

    const startTime = Date.now();
    let stepIdx = 0;
    setAiStep(STEP_MESSAGES[stepIdx].text);
    const stepTimer = setInterval(() => {
      stepIdx = Math.min(stepIdx + 1, STEP_MESSAGES.length - 1);
      setAiStep(STEP_MESSAGES[stepIdx].text);
      setStepProgress(STEP_MESSAGES[stepIdx].pct);
    }, 1400);

    // Fetch daily weather for the trip location and days
    let weatherSummary = "Warm, comfortable travel weather predicted.";
    try {
      const dailyWeather = await getDailyWeatherForTrip(normalizedLocation, normalizedDays);
      if (Array.isArray(dailyWeather) && dailyWeather.length > 0) {
        weatherSummary = dailyWeather.map((w, idx) => `Day ${idx + 1}: ${w.label}, max temp ${w.tempC}°C, wind ${w.windKmh || 0} km/h`).join("; ");
      }
    } catch (e) {
      console.warn("Could not retrieve daily weather for planning:", e);
    }

    // Seasonal guidelines
    let seasonalContext = "";
    if (formData.departureDate) {
      const depDate = new Date(formData.departureDate);
      const month = depDate.getMonth();
      let season = "Spring";
      if (month === 11 || month === 0 || month === 1) season = "Winter";
      else if (month >= 2 && month <= 4) season = "Spring";
      else if (month >= 5 && month <= 7) season = "Summer";
      else season = "Autumn";

      seasonalContext = `Travel Season: ${season} (Departure: ${formData.departureDate}${formData.returnDate ? `, Return: ${formData.returnDate}` : ""}). `;

      const locLower = normalizedLocation.toLowerCase();
      if (season === "Summer" && (locLower.includes("marrakech") || locLower.includes("fes") || locLower.includes("zagora") || locLower.includes("merzouga"))) {
        seasonalContext += `CRITICAL SUMMER RULE: Due to high Moroccan summer heat, prioritize early morning activities, late afternoon shade, rooftop dining, pool riads, night activities, and air-conditioned experiences.`;
      } else if (season === "Winter" && (locLower.includes("atlas") || locLower.includes("ifrane") || locLower.includes("mountains"))) {
        seasonalContext += `CRITICAL WINTER RULE: Due to cold mountain conditions, prioritize indoor hammams, mountain experiences, fireplaces, museums, hot tea sessions, and cozy mountain lodges.`;
      } else if (locLower.includes("essaouira") || locLower.includes("agadir") || locLower.includes("dakhla") || locLower.includes("coast") || locLower.includes("beach")) {
        seasonalContext += `CRITICAL SURF RULE: Prioritize coastal activities, surf and windsurf recommendations, port walks, fresh seaside seafood dining, and beach sunsets.`;
      }
    }

    const FINAL_PROMPT = `Generate a Morocco-only luxury travel plan for ${normalizedLocation} for ${normalizedDays} days for ${formData.traveler} with a ${formData.budget} budget.
${seasonalContext}
Weather Forecast Context: ${weatherSummary}
Return strict JSON with keys: hotel_options (name,address,price,image_url,geo_coordinates,rating,description), itinerary (day, plan[] where EACH DAY must include exactly 4 structured activities: 1) "Morning Activity", 2) "Lunch", 3) "Afternoon Experience", and 4) "Dinner" (and optionally "Nightlife"). Each plan item has time (e.g., Morning, Lunch, Afternoon, Dinner), place, details, image_url, geo_coordinates, ticket_pricing, rating), restaurants (name,cuisine,price_range), local_experiences (string array), transportation (string array), budget_estimate (string), best_travel_time (string), cultural_recommendations (string array). Include only real Moroccan places. Make sure the generated daily plan is directly weather and season aware, optimizing activities for the specified context.`;

    let tripData = null;
    let isMockData = false;
    try {
      tripData = await generateTripData({
        prompt: FINAL_PROMPT,
        location: normalizedLocation,
        noOfDays: String(normalizedDays),
        traveler: formData.traveler,
        budget: formData.budget,
      });
      isMockData = tripData?.metadata?.source === "mock";
    } catch { tripData = null; }

    if (!tripData || typeof tripData !== "object" ||
        !Array.isArray(tripData.itinerary) || tripData.itinerary.length === 0) {
      tripData = buildMockTripData(normalizedLocation, String(normalizedDays), formData.traveler, formData.budget);
      isMockData = true;
    }

    setStepProgress(95);

    // Enforce a minimum cinematic loading duration of 5.5s
    const elapsedTime = Date.now() - startTime;
    const minLoadingTime = 5500;
    if (elapsedTime < minLoadingTime) {
      await new Promise(r => setTimeout(r, minLoadingTime - elapsedTime));
    }

    setStepProgress(98);

    try {
      const docId = editingTripId || Date.now().toString();
      const payload = {
        id: docId,
        createdAt: new Date().toISOString(),
        destination: normalizedLocation,
        isMockData,
        userSelection: { ...formData, location: normalizedLocation, noOfDays: String(normalizedDays) },
        tripData,
      };
      const savedTrip = editingTripId ? updateTripById(editingTripId, payload) : saveTrip(payload);
      
      setStepProgress(100);
      setAiStep("Finalizing itinerary...");
      
      // Wait a tiny bit at 100% so the user sees the bar fill up
      await new Promise(r => setTimeout(r, 600));

      toast(isMockData ? "Trip created with premium fallback data ✨" : editingTripId ? "Trip updated ✨" : "AI trip generated ✨");
      navigate(`/view-trip/${savedTrip?.id || payload.id}`);
    } catch {
      toast("Trip generated — saving failed. Please retry.");
    } finally {
      clearInterval(stepTimer);
      setLoading(false);
      isSubmitting.current = false;
    }
  };

  return (
    <>
      <AnimatePresence>
        {loading && <AiLoadingOverlay step={aiStep} progress={stepProgress} />}
      </AnimatePresence>

      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8 pb-20">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-8"
        >
          {/* Hero header */}
          <motion.div variants={itemVariants} className="text-center space-y-3 py-4">
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/5 px-4 py-1.5 text-xs font-medium text-cyan-400/80 backdrop-blur-sm"
            >
              <Sparkles className="h-3 w-3 text-cyan-400 animate-pulse" />
              AI-Powered Morocco Trip Planner
            </motion.span>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl xl:text-5xl">
              Craft your perfect{" "}
              <span className="text-gradient">Morocco journey</span>
            </h1>
            <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
              Reliable AI with premium fallback — you always get a beautiful
              itinerary, no matter what.
            </p>
          </motion.div>

          {/* Destination chips */}
          <motion.div variants={itemVariants}>
            <p className="text-xs text-muted-foreground mb-3 font-semibold uppercase tracking-widest">
              Popular destinations
            </p>
            <div className="flex flex-wrap gap-2">
              {MOROCCO_CITIES.map((city) => (
                <motion.button
                  key={city}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  type="button"
                  onClick={() => handleInputChange("location", city)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                    formData.location === city
                      ? "border-cyan-400/50 bg-cyan-500/12 text-cyan-300 shadow-md shadow-cyan-500/15 glow-cyan"
                      : "border-white/[0.07] bg-white/[0.03] text-muted-foreground hover:border-white/[0.15] hover:text-foreground hover:bg-white/[0.06]"
                  }`}
                >
                  {city}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Form grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Left column */}
            <motion.div variants={itemVariants} className="space-y-5">
              <div className="glass-panel p-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
                    Destination
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-cyan-400/60" />
                    <Input
                      type="text"
                      placeholder="e.g. Marrakech, Chefchaouen…"
                      value={formData.location}
                      onChange={(e) => handleInputChange("location", e.target.value)}
                      className="pl-9 h-11 bg-white/[0.03] border-white/[0.08] focus:border-cyan-400/40 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
                    Duration (days)
                  </label>
                  <Input
                    placeholder="1 – 14 days"
                    type="number"
                    min="1"
                    max="14"
                    value={formData.noOfDays}
                    onChange={(e) => handleInputChange("noOfDays", e.target.value)}
                    className="h-11 bg-white/[0.03] border-white/[0.08] focus:border-cyan-400/40 transition-colors"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
                      Departure Date
                    </label>
                    <Input
                      type="date"
                      value={formData.departureDate}
                      onChange={(e) => handleInputChange("departureDate", e.target.value)}
                      className="h-11 bg-white/[0.03] border-white/[0.08] focus:border-cyan-400/40 transition-colors text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">
                      Return Date
                    </label>
                    <Input
                      type="date"
                      value={formData.returnDate}
                      onChange={(e) => handleInputChange("returnDate", e.target.value)}
                      className="h-11 bg-white/[0.03] border-white/[0.08] focus:border-cyan-400/40 transition-colors text-white"
                    />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right column — Budget */}
            <motion.div variants={itemVariants}>
              <div className="glass-panel p-5">
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
                  Budget style
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {SelectBudgetOptions.map((item) => {
                    const Icon = iconMap[item.icon] || Sparkles;
                    const selected = formData.budget === item.title;
                    return (
                      <SelectionCard
                        key={item.id}
                        selected={selected}
                        onClick={() => handleInputChange("budget", item.title)}
                      >
                        <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-300 ${selected ? "bg-cyan-500/18 shadow-sm shadow-cyan-500/20" : "bg-white/[0.05]"}`}>
                          <Icon className={`h-4 w-4 transition-colors ${selected ? "text-cyan-400" : "text-muted-foreground"}`} />
                        </div>
                        <p className="text-sm font-semibold">{item.title}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">{item.desc}</p>
                      </SelectionCard>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Traveler type */}
          <motion.div variants={itemVariants}>
            <div className="glass-panel p-5">
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">
                Travel group
              </label>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {SelectTravelList.map((item) => {
                  const Icon = iconMap[item.icon] || Sparkles;
                  const selected = formData.traveler === item.people;
                  return (
                    <SelectionCard
                      key={item.id}
                      selected={selected}
                      onClick={() => handleInputChange("traveler", item.people)}
                    >
                      <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-300 ${selected ? "bg-purple-500/18 shadow-sm shadow-purple-500/20" : "bg-white/[0.05]"}`}>
                        <Icon className={`h-4 w-4 transition-colors ${selected ? "text-purple-400" : "text-muted-foreground"}`} />
                      </div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{item.desc}</p>
                    </SelectionCard>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Generate button */}
          <motion.div variants={itemVariants} className="flex justify-center pt-2">
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
              <Button
                disabled={loading}
                onClick={onGenerateTrip}
                size="lg"
                className="h-14 px-12 rounded-full font-bold text-base gap-3 bg-gradient-to-r from-cyan-500 to-purple-500 border-0 text-white shadow-2xl shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all duration-300 disabled:opacity-60 disabled:pointer-events-none"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Sparkles className="h-5 w-5" />
                )}
                {loading ? "Generating…" : "Generate My Morocco Trip"}
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </>
  );
}

export default CreateTrip;
