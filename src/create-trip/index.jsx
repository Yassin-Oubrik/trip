import { Input } from "@/components/ui/input";
import { AI_PROMPT, SelectBudgetOptions, SelectTravelList } from "@/constants/options";
import React, { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { generateTripData } from "@/service/AIModel";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MOROCCO_CITIES, buildMockTripData, getMoroccoImageByText } from "@/service/moroccoData";
import { getTripById, saveTrip, updateTripById } from "@/service/tripStorage";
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
function AiLoadingOverlay({ step, progress }) {
  const [previewIdx, setPreviewIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setPreviewIdx(i => (i + 1) % PREVIEW_CITIES.length), 2200);
    return () => clearInterval(t);
  }, []);

  const previewCity = PREVIEW_CITIES[previewIdx];
  const previewImg = getMoroccoImageByText(previewCity);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
      className="fixed inset-0 z-[60] flex items-center justify-center"
      style={{ background: "rgba(6,8,14,0.92)", backdropFilter: "blur(24px) saturate(1.3)" }}
    >
      {/* Animated background destination preview */}
      <AnimatePresence mode="wait">
        <motion.div
          key={previewCity}
          initial={{ opacity: 0, scale: 1.1, filter: "blur(12px)" }}
          animate={{ opacity: 0.25, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, filter: "blur(8px)" }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <img
            src={previewImg}
            alt=""
            className="h-full w-full object-cover"
            onError={e => { e.currentTarget.style.opacity = "0"; }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/60 to-background/95" />
        </motion.div>
      </AnimatePresence>

      {/* Ambient glow orbs */}
      <div className="pointer-events-none absolute top-1/4 left-1/4 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-1/4 right-1/4 h-[500px] w-[500px] rounded-full bg-purple-500/10 blur-[100px]" />

      {/* Main card */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="relative z-10 w-full max-w-[480px] mx-4 overflow-hidden rounded-3xl"
        style={{
          background: "rgba(10,12,20,0.85)",
          border: "1px solid rgba(255,255,255,0.08)",
          boxShadow: "0 0 0 1px rgba(6,182,212,0.1), 0 40px 80px rgba(0,0,0,0.8), 0 0 80px rgba(6,182,212,0.08)",
          backdropFilter: "blur(40px) saturate(1.5)",
        }}
      >
        {/* Top gradient bar */}
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

        {/* Inner glow */}
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 h-40 w-64 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

        <div className="relative p-8 md:p-10">
          {/* Icon cluster */}
          <div className="mx-auto mb-8 relative w-20 h-20">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/[0.1] bg-gradient-to-br from-cyan-500/20 to-purple-500/20 shadow-xl shadow-cyan-500/20">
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

          <h2 className="text-center text-2xl font-bold tracking-tight text-white">
            Morocco AI Engine
          </h2>
          <AnimatePresence mode="wait">
            <motion.p
              key={previewCity}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="mt-1.5 text-center text-sm text-cyan-400 font-medium"
            >
              Analyzing {previewCity} topography…
            </motion.p>
          </AnimatePresence>

          {/* Progress bar */}
          <div className="mt-6 relative h-1.5 overflow-hidden rounded-full bg-white/[0.05]">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: "linear-gradient(90deg, #06b6d4, #a855f7, #06b6d4)",
                backgroundSize: "200% 100%",
              }}
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            />
            {/* Shimmer on progress */}
            <motion.div
              className="absolute inset-0 opacity-60"
              style={{
                background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)",
                backgroundSize: "200% 100%",
              }}
              animate={{ backgroundPosition: ["200% 0", "-200% 0"] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          </div>

          {/* % counter */}
          <div className="mt-2 flex justify-between text-[10px] text-muted-foreground/50">
            <span>AI Processing</span>
            <motion.span
              key={Math.round(progress)}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-mono text-cyan-400/70"
            >
              {Math.round(progress)}%
            </motion.span>
          </div>

          {/* Current step text */}
          <AnimatePresence mode="wait">
            <motion.p
              key={step}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="mt-4 text-center text-sm font-medium text-foreground/80"
            >
              {step}
            </motion.p>
          </AnimatePresence>

          {/* Step checklist */}
          <div className="mt-5 space-y-2">
            {STEP_MESSAGES.map((s, i) => {
              const done = progress > s.pct;
              const active = !done && progress >= (STEP_MESSAGES[i - 1]?.pct ?? 0);
              return (
                <motion.div
                  key={s.text}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: done || active ? 1 : 0.25, x: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.35 }}
                  className="flex items-center gap-2.5"
                >
                  <div
                    className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border transition-all duration-500 ${
                      done
                        ? "border-cyan-400/60 bg-cyan-500/15 shadow-sm shadow-cyan-500/20"
                        : active
                        ? "border-white/20 bg-white/5"
                        : "border-white/8"
                    }`}
                  >
                    {done && <Check className="h-3 w-3 text-cyan-400" />}
                    {active && (
                      <motion.span
                        animate={{ scale: [1, 1.4, 1] }}
                        transition={{ duration: 0.8, repeat: Infinity }}
                        className="h-1.5 w-1.5 rounded-full bg-cyan-400"
                      />
                    )}
                  </div>
                  <span className="text-xs mr-2">{s.icon}</span>
                  <span
                    className={`text-xs transition-colors duration-300 ${
                      done
                        ? "text-foreground/90"
                        : active
                        ? "text-muted-foreground"
                        : "text-muted-foreground/30"
                    }`}
                  >
                    {s.text}
                  </span>
                </motion.div>
              );
            })}
          </div>

          <p className="mt-6 text-center text-[10px] text-muted-foreground/30 tracking-wide">
            Premium fallback itinerary ready if AI is slow
          </p>
        </div>

        {/* Bottom gradient bar */}
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-purple-400/30 to-transparent" />
      </motion.div>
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