import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, MessageCircle, SendHorizonal, Sparkles, X } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { safeGet, safeSet } from "@/service/safeStorage";

const CHAT_STORAGE_KEY = "amudux_chat_history_v1";

const QUICK_PROMPTS = [
  "Best 4 days in Marrakech",
  "Luxury desert + riad plan",
  "Family trip from Casablanca",
  "Best season for Chefchaouen",
  "Budget travel tips Morocco",
  "Hidden gems in Fes",
];

const WELCOME_MESSAGE = {
  role: "assistant",
  text: "Welcome to Ask Morocco AI. Tell me your travel style and I will craft tailored recommendations.",
};

const getAiReply = (prompt) => {
  try {
    const text = (prompt || "").toLowerCase();
    if (text.includes("marrakech")) {
      return "For Marrakech, focus on Medina mornings, Majorelle Garden at sunset, and one Atlas day trip with a premium hammam recovery evening.";
    }
    if (text.includes("desert") || text.includes("sahara") || text.includes("merzouga")) {
      return "A luxury Morocco desert route works best as Marrakech → Ouarzazate → Merzouga with private transfer and riad stays. Camp under the stars in Erg Chebbi.";
    }
    if (text.includes("family") || text.includes("kids") || text.includes("children")) {
      return "For families, blend easy city walks, coastal time in Essaouira or Agadir, and interactive cultural experiences like cooking classes and pottery workshops.";
    }
    if (text.includes("season") || text.includes("weather") || text.includes("when")) {
      return "Spring (March–May) and autumn (September–November) are generally the best for Morocco comfort, especially for medinas, mountains, and Sahara transitions.";
    }
    if (text.includes("budget") || text.includes("cheap") || text.includes("affordable")) {
      return "Budget travelers can stay in hostels/basic riads (200–400 MAD/night), eat at local markets, and take shared transport. Morocco is very affordable compared to Europe.";
    }
    if (text.includes("fes") || text.includes("fez")) {
      return "Fes is Morocco's cultural capital. Must-sees: the Medina (UNESCO), Bou Inania Madrasa, tanneries, and the Jewish Quarter. Plan 2–3 days minimum.";
    }
    if (text.includes("chefchaouen") || text.includes("blue city")) {
      return "Chefchaouen is perfect for 1–2 days. Wander blue streets, hike Ras El Maa waterfall, and enjoy rooftop dining with Rif Mountains views.";
    }
    if (text.includes("food") || text.includes("eat") || text.includes("cuisine")) {
      return "Moroccan cuisine highlights: tagine, couscous (Friday tradition), pastilla, harira soup, msemen, and fresh mint tea. Don't miss Jemaa el-Fna food stalls in Marrakech.";
    }
    if (text.includes("riad") || text.includes("hotel") || text.includes("stay")) {
      return "Riads (traditional courtyard houses) are the quintessential Morocco stay. Book in medina areas for immersion. Luxury riads range 800–2500 MAD/night.";
    }
    if (text.includes("essaouira") || text.includes("coast") || text.includes("beach")) {
      return "Essaouira offers Atlantic breezes, a charming fishing port, and excellent windsurfing. It's a great 2-day escape from Marrakech (3h drive).";
    }
    if (text.includes("atlas") || text.includes("mountain") || text.includes("trek")) {
      return "The Atlas Mountains offer stunning trekking routes. Toubkal (4167m) is North Africa's highest peak. Day trips from Marrakech visit Ourika Valley or Imlil.";
    }
    if (text.includes("tifinagh") || text.includes("amazigh") || text.includes("berber")) {
      return "Amazigh culture is Morocco's indigenous heritage. Learn Tifinagh script on AMUDUX, explore Berber villages in the Atlas, and discover ancient traditions.";
    }
    return "I recommend balancing city culture, nature, and one signature local experience daily. I can tailor a route by budget and travel style — just tell me more!";
  } catch {
    return "I'm here to help plan your Morocco trip. Try asking about specific cities, seasons, or travel styles!";
  }
};

function FloatingAiAssistant() {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState(() => {
    const saved = safeGet(CHAT_STORAGE_KEY, null);
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return [WELCOME_MESSAGE];
  });
  const messagesEndRef = useRef(null);
  const isSending = useRef(false);

  // Listen for sidebar "Ask AMUDUX AI" button
  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("amudux:assistant:open", handler);
    return () => window.removeEventListener("amudux:assistant:open", handler);
  }, []);

  // Persist chat history
  useEffect(() => {
    if (messages.length > 1) {
      // Keep only last 50 messages to prevent storage bloat
      const toSave = messages.slice(-50);
      safeSet(CHAT_STORAGE_KEY, toSave);
    }
  }, [messages]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const lastAssistantMessage = useMemo(
    () => [...messages].reverse().find((msg) => msg?.role === "assistant")?.text,
    [messages]
  );

  const sendPrompt = async (value) => {
    // Double-send guard
    if (isSending.current || typing) return;

    const nextPrompt = (value || prompt || "").trim();
    if (!nextPrompt) return;

    isSending.current = true;
    setMessages((prev) => [...prev, { role: "user", text: nextPrompt }]);
    setPrompt("");
    setTyping(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 700 + Math.random() * 500));
      const reply = getAiReply(nextPrompt);
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Something went wrong. Please try again — I'm here to help!" },
      ]);
    } finally {
      setTyping(false);
      isSending.current = false;
    }
  };

  const clearChat = () => {
    setMessages([WELCOME_MESSAGE]);
    safeSet(CHAT_STORAGE_KEY, [WELCOME_MESSAGE]);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-[360px] overflow-hidden rounded-3xl border border-white/20 bg-background/85 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <div className="flex items-center gap-2">
                <div className="rounded-full bg-primary/20 p-2">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Ask Morocco AI</p>
                  <p className="text-xs text-muted-foreground">
                    Concierge mode
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={clearChat}
                  title="Clear chat"
                  className="h-8 w-8"
                >
                  <span className="text-xs">🗑</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="max-h-[340px] space-y-3 overflow-y-auto p-4">
              {messages.map((message, index) => (
                <div
                  key={`${message?.role || "msg"}-${index}`}
                  className={`rounded-2xl px-3 py-2 text-sm ${
                    message?.role === "assistant"
                      ? "bg-secondary text-secondary-foreground"
                      : "ml-10 bg-primary text-primary-foreground"
                  }`}
                >
                  {message?.text || "..."}
                </div>
              ))}
              {typing && (
                <div className="flex items-center gap-2 rounded-2xl bg-secondary px-3 py-2 text-sm">
                  <Sparkles className="h-4 w-4 animate-pulse" />
                  Morocco AI is thinking...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="space-y-2 border-t border-white/10 p-4">
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    disabled={typing}
                    onClick={() => sendPrompt(item)}
                    className="rounded-full border border-white/20 px-3 py-1 text-xs text-muted-foreground transition hover:bg-white/10 disabled:opacity-50"
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ask about Morocco trips..."
                  disabled={typing}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendPrompt();
                    }
                  }}
                />
                <Button
                  onClick={() => sendPrompt()}
                  size="icon"
                  disabled={typing || !prompt.trim()}
                >
                  <SendHorizonal className="h-4 w-4" />
                </Button>
              </div>
              {lastAssistantMessage && (
                <p className="line-clamp-1 text-xs text-muted-foreground">
                  {lastAssistantMessage}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        className="h-14 w-14 rounded-full shadow-xl"
        onClick={() => setOpen((prev) => !prev)}
        size="icon"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>
    </div>
  );
}

export default FloatingAiAssistant;
