import { Input } from "@/components/ui/input";
import { AI_PROMPT, SelectBudgetOptions, SelectTravelList } from "@/constants/options";
import React, { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { generateTripData } from "@/service/AIModel";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MOROCCO_CITIES, buildMockTripData } from "@/service/moroccoData";
import { getTripById, saveTrip, updateTripById } from "@/service/tripStorage";
import {
  BadgeDollarSign, Gem, Home, Loader2,
  MapPin, Sparkles, User, Users, Wallet, Check,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const STEP_MESSAGES = [
  { text: "Analyzing your traveler profile", pct: 20 },
  { text: "Designing premium Morocco route", pct: 40 },
  { text: "Matching hotels, riads & experiences", pct: 60 },
  { text: "Crafting cinematic day-by-day plan", pct: 78 },
  { text: "Finalizing AI itinerary", pct: 90 },
  { text: "Saving your premium journey", pct: 98 },
];

const iconMap = {
  user: User, heart: Sparkles, home: Home,
  users: Users, wallet: Wallet, "badge-dollar-sign": BadgeDollarSign, gem: Gem,
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] } },
};
const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };

/* ── Cinematic AI Loading Overlay ── */
function AiLoadingOverlay({ step, progress }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(16px)" }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.35 }}
        className="relative w-full max-w-md mx-4 overflow-hidden rounded-3xl border border-white/[0.1] bg-background/90 p-8 shadow-2xl"
      >
        {/* Ambient glow */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-purple-500/10" />
        <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-cyan-500/8 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-purple-500/8 blur-3xl" />

        <div className="relative">
          {/* Icon */}
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/[0.1] bg-gradient-to-br from-cyan-500/20 to-purple-500/20">
            <Sparkles className="h-7 w-7 text-cyan-400 animate-pulse" />
          </div>

          <h2 className="text-center text-xl font-semibold">Morocco AI is crafting</h2>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            your personalized itinerary
          </p>

          {/* Progress bar */}
          <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-500"
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>

          {/* Step text */}
          <AnimatePresence mode="wait">
            <motion.p
              key={step}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25 }}
              className="mt-3 text-center text-xs text-muted-foreground"
            >
              {step}
            </motion.p>
          </AnimatePresence>

          {/* Steps checklist */}
          <div className="mt-6 space-y-2">
            {STEP_MESSAGES.map((s, i) => {
              const done = progress > s.pct;
              const active = !done && progress >= (STEP_MESSAGES[i - 1]?.pct ?? 0);
              return (
                <motion.div
                  key={s.text}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: done || active ? 1 : 0.3, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                  className="flex items-center gap-2.5"
                >
                  <div
                    className={`flex h-4 w-4 items-center justify-center rounded-full border transition-all duration-300 ${
                      done
                        ? "border-cyan-400 bg-cyan-400/20"
                        : active
                          ? "border-white/30 bg-white/5"
                          : "border-white/10"
                    }`}
                  >
                    {done && <Check className="h-2.5 w-2.5 text-cyan-400" />}
                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-white/60 animate-pulse" />
                    )}
                  </div>
                  <span className={`text-xs ${done ? "text-foreground" : active ? "text-muted-foreground" : "text-muted-foreground/40"}`}>
                    {s.text}
                  </span>
                </motion.div>
              );
            })}
          </div>

          <p className="mt-6 text-center text-[11px] text-muted-foreground/50">
            A premium fallback itinerary is ready if AI is slow
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── Selection Card ── */
function SelectionCard({ selected, onClick, children }) {
  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`selection-card p-4 rounded-2xl cursor-pointer ${selected ? "selected" : ""}`}
    >
      {selected && (
        <motion.div
          layoutId="selection-check"
          className="absolute top-2.5 right-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-cyan-500/20 border border-cyan-400/40"
        >
          <Check className="h-3 w-3 text-cyan-400" />
        </motion.div>
      )}
      {children}
    </motion.div>
  );
}

function CreateTrip() {
  const [formData, setFormData] = useState({ location: "", noOfDays: "", budget: "", traveler: "" });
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
        });
      }
    } catch { /* silent */ }
  }, [editingTripId]);

  const handleInputChange = (name, value) =>
    setFormData((prev) => ({ ...prev, [name]: typeof value === "string" ? value : "" }));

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

    let stepIdx = 0;
    setAiStep(STEP_MESSAGES[stepIdx].text);
    const stepTimer = setInterval(() => {
      stepIdx = Math.min(stepIdx + 1, STEP_MESSAGES.length - 1);
      setAiStep(STEP_MESSAGES[stepIdx].text);
      setStepProgress(STEP_MESSAGES[stepIdx].pct);
    }, 1400);

    const FINAL_PROMPT = AI_PROMPT
      .replace("{location}", normalizedLocation)
      .replace("{totalDays}", String(normalizedDays))
      .replace("{traveler}", formData.traveler)
      .replace("{budget}", formData.budget);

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

      <div className="mx-auto max-w-5xl px-4 py-8 md:px-8 pb-16">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="space-y-8"
        >
          {/* Hero header */}
          <motion.div variants={itemVariants} className="text-center space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3 w-3 text-cyan-400" />
              AI-Powered Morocco Trip Planner
            </span>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Craft your perfect{" "}
              <span className="text-gradient">Morocco journey</span>
            </h1>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Reliable AI with premium fallback — you always get a beautiful
              itinerary, no matter what.
            </p>
          </motion.div>

          {/* Destination chips */}
          <motion.div variants={itemVariants}>
            <p className="text-xs text-muted-foreground mb-2.5 font-medium uppercase tracking-wider">Popular destinations</p>
            <div className="flex flex-wrap gap-2">
              {MOROCCO_CITIES.map((city) => (
                <motion.button
                  key={city}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => handleInputChange("location", city)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                    formData.location === city
                      ? "border-cyan-400/40 bg-cyan-500/10 text-cyan-300 shadow-sm shadow-cyan-500/10"
                      : "border-white/[0.08] bg-white/[0.03] text-muted-foreground hover:border-white/[0.15] hover:text-foreground"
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
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Destination
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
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
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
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
              </div>
            </motion.div>

            {/* Right column — Budget */}
            <motion.div variants={itemVariants}>
              <div className="glass-panel p-5">
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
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
                        <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${selected ? "bg-cyan-500/15" : "bg-white/[0.05]"}`}>
                          <Icon className={`h-4 w-4 ${selected ? "text-cyan-400" : "text-muted-foreground"}`} />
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
              <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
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
                      <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${selected ? "bg-purple-500/15" : "bg-white/[0.05]"}`}>
                        <Icon className={`h-4 w-4 ${selected ? "text-purple-400" : "text-muted-foreground"}`} />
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
          <motion.div variants={itemVariants} className="flex justify-center">
            <Button
              disabled={loading}
              onClick={onGenerateTrip}
              size="lg"
              className="h-14 px-10 rounded-full font-bold text-base gap-3 bg-gradient-to-r from-cyan-500 to-purple-500 border-0 text-white shadow-xl shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all duration-300 hover:scale-[1.02] disabled:opacity-60 disabled:pointer-events-none"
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
      </div>
    </>
  );
}

export default CreateTrip;