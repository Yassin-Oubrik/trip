import { Input } from "@/components/ui/input";
import {
  AI_PROMPT,
  SelectBudgetOptions,
  SelectTravelList,
} from "@/constants/options";
import React, { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { generateTripData } from "@/service/AIModel";
import { useNavigate, useSearchParams } from "react-router-dom";
import { MOROCCO_CITIES, buildMockTripData } from "@/service/moroccoData";
import { getTripById, saveTrip, updateTripById } from "@/service/tripStorage";
import {
  BadgeDollarSign,
  Gem,
  Home,
  Loader2,
  RefreshCcw,
  Sparkles,
  User,
  Users,
  Wallet,
} from "lucide-react";
import { motion } from "framer-motion";
import { useEffect } from "react";

const STEP_MESSAGES = [
  "Analyzing traveler profile",
  "Designing premium Morocco route",
  "Matching hotels, riads, and experiences",
  "Finalizing cinematic itinerary",
  "Validating itinerary quality",
];

const iconMap = {
  user: User,
  heart: Sparkles,
  home: Home,
  users: Users,
  wallet: Wallet,
  "badge-dollar-sign": BadgeDollarSign,
  gem: Gem,
};

function CreateTrip() {
  const [formData, setFormData] = useState({
    location: "",
    noOfDays: "",
    budget: "",
    traveler: "",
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
        });
      }
    } catch {
      // Silently fail — user can still fill form manually
    }
  }, [editingTripId]);

  const handleInputChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: typeof value === "string" ? value : "",
    }));
  };

  const onGenerateTrip = async () => {
    // Double-submit guard
    if (isSubmitting.current || loading) return;

    const normalizedLocation = (formData.location || "").trim();
    const normalizedDays = Number(formData.noOfDays);

    if (
      !normalizedLocation ||
      !normalizedDays ||
      !formData.budget ||
      !formData.traveler
    ) {
      toast("Please fill all the details");
      return;
    }

    if (normalizedDays < 1 || normalizedDays > 14) {
      toast("Please choose up to 14 days for better itinerary quality.");
      return;
    }

    isSubmitting.current = true;
    setLoading(true);
    setStepProgress(0);

    let stepIndex = 0;
    setAiStep(STEP_MESSAGES[stepIndex]);
    const stepTimer = setInterval(() => {
      stepIndex = (stepIndex + 1) % STEP_MESSAGES.length;
      setAiStep(STEP_MESSAGES[stepIndex]);
      setStepProgress((prev) => Math.min(prev + 15, 90));
    }, 1200);

    const FINAL_PROMPT = AI_PROMPT.replace("{location}", normalizedLocation)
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
    } catch (error) {
      console.warn("[CreateTrip] AI generation failed, using fallback:", error);
      tripData = null;
    }

    // GUARANTEE: If AI returned nothing, build mock data
    if (!tripData || typeof tripData !== "object") {
      tripData = buildMockTripData(
        normalizedLocation,
        String(normalizedDays),
        formData.traveler,
        formData.budget
      );
      isMockData = true;
    }

    // Ensure itinerary exists
    if (
      !Array.isArray(tripData.itinerary) ||
      tripData.itinerary.length === 0
    ) {
      tripData = buildMockTripData(
        normalizedLocation,
        String(normalizedDays),
        formData.traveler,
        formData.budget
      );
      isMockData = true;
    }

    setStepProgress(95);
    setAiStep("Saving your premium itinerary...");

    try {
      const docId = editingTripId || Date.now().toString();
      const payload = {
        id: docId,
        createdAt: new Date().toISOString(),
        destination: normalizedLocation,
        isMockData,
        userSelection: {
          ...formData,
          location: normalizedLocation,
          noOfDays: String(normalizedDays),
        },
        tripData,
      };

      const savedTrip = editingTripId
        ? updateTripById(editingTripId, payload)
        : saveTrip(payload);

      if (!savedTrip) {
        // Even if storage fails, still try to navigate with the data
        saveTrip({ ...payload, id: Date.now().toString() });
      }

      setStepProgress(100);

      toast(
        isMockData
          ? "Trip created with premium fallback data ✨"
          : editingTripId
            ? "Trip updated successfully ✨"
            : "AI trip generated successfully ✨"
      );

      navigate(`/view-trip/${savedTrip?.id || payload.id}`);
    } catch (saveError) {
      console.error("[CreateTrip] Save failed:", saveError);
      toast("Trip generated but could not be saved. Please try again.");
    } finally {
      clearInterval(stepTimer);
      setAiStep("");
      setStepProgress(0);
      setLoading(false);
      isSubmitting.current = false;
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 md:px-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel cinematic-gradient rounded-3xl p-6"
      >
        <h2 className="text-3xl font-semibold md:text-4xl">
          Cinematic Morocco AI Planner
        </h2>
        <p className="mt-2 text-muted-foreground">
          Build reliable, immersive itineraries with fallback intelligence and
          premium UX.
        </p>
      </motion.div>

      <div className="mt-6">
        <h3 className="text-sm text-gray-500 mb-2">
          Popular destinations in Morocco
        </h3>
        <div className="glass-panel flex flex-wrap gap-2 p-4">
          {MOROCCO_CITIES.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => handleInputChange("location", city)}
              className="rounded-full border border-white/20 px-3 py-1 text-sm transition hover:bg-white/10"
            >
              {city}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-panel space-y-6 p-5">
          <h2 className="text-xl my-3 font-medium">
            Which Moroccan destination do you want to visit?
          </h2>
          <Input
            type="text"
            placeholder="Example: Marrakech"
            value={formData.location}
            onChange={(e) => handleInputChange("location", e.target.value)}
          />

          <h2 className="text-xl my-3 font-medium">
            How many days are you planning your trip?
          </h2>
          <Input
            placeholder="Ex. 4"
            type="number"
            min="1"
            max="14"
            value={formData.noOfDays}
            onChange={(e) => handleInputChange("noOfDays", e.target.value)}
          />
        </div>

        <div className="glass-panel space-y-6 p-5">
          <h2 className="text-xl my-3 font-medium">What is your budget?</h2>
          <div className="grid grid-cols-3 gap-5 mt-5">
            {SelectBudgetOptions.map((item) => (
              <div
                key={item.id}
                onClick={() => handleInputChange("budget", item.title)}
                className={`p-4 border cursor-pointer rounded-lg hover:shadow-lg ${
                  formData.budget === item.title && "shadow-lg border-black"
                }`}
              >
                {(() => {
                  const Icon = iconMap[item.icon] || Sparkles;
                  return <Icon className="h-8 w-8" />;
                })()}
                <h2 className="font-bold text-lg">{item.title}</h2>
                <h2 className="text-sm text-gray-500">{item.desc}</h2>
              </div>
            ))}
          </div>

          <h2 className="text-xl my-3 font-medium">
            Who do you plan on traveling with on your Morocco trip?
          </h2>
          <div className="grid grid-cols-3 gap-5 mt-5">
            {SelectTravelList.map((item) => (
              <div
                key={item.id}
                onClick={() => handleInputChange("traveler", item.people)}
                className={`p-4 border cursor-pointer rounded-lg hover:shadow-lg ${
                  formData.traveler === item.people && "shadow-lg border-black"
                }`}
              >
                {(() => {
                  const Icon = iconMap[item.icon] || Sparkles;
                  return <Icon className="h-8 w-8" />;
                })()}
                <h2 className="font-bold text-lg">{item.title}</h2>
                <h2 className="text-sm text-gray-500">{item.desc}</h2>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="my-8 flex flex-wrap items-center justify-end gap-3">
        <Button disabled={loading} onClick={onGenerateTrip}>
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          {loading ? "Generating..." : "Generate Trip"}
        </Button>
      </div>

      {loading && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel shimmer-bg rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin" />
            <p className="text-sm font-medium">
              {aiStep || "Morocco AI is generating..."}
            </p>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full bg-primary/40"
              initial={{ width: "0%" }}
              animate={{ width: `${stepProgress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            This usually takes 5–15 seconds. A premium fallback is ready if AI
            is slow.
          </p>
        </motion.div>
      )}
    </div>
  );
}

export default CreateTrip;