import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, MessageCircle, SendHorizonal, Sparkles, Trash2, X } from "lucide-react";
import { Input } from "../ui/input";
import { safeGet, safeSet } from "@/service/safeStorage";

const CHAT_STORAGE_KEY = "amudux_chat_history_v1";

const QUICK_PROMPTS = [
  "Best 4 days in Marrakech",
  "Luxury desert + riad plan",
  "Family trip from Casablanca",
  "Best season to visit",
  "Budget tips Morocco",
  "Hidden gems in Fes",
];

const WELCOME_MESSAGE = {
  role: "assistant",
  text: "Welcome to Ask Morocco AI. Tell me your travel style and I'll craft tailored recommendations.",
};

const getAiReply = (prompt) => {
  try {
    const text = (prompt || "").toLowerCase();
    if (text.includes("marrakech"))
      return "For Marrakech, focus on Medina mornings, Majorelle Garden at sunset, and one Atlas day trip with a premium hammam recovery evening.";
    if (text.includes("desert") || text.includes("sahara") || text.includes("merzouga"))
      return "A luxury Morocco desert route: Marrakech → Ouarzazate → Merzouga with private transfer and riad stays. Camp under the stars in Erg Chebbi.";
    if (text.includes("family") || text.includes("kids"))
      return "For families, blend easy city walks, coastal time in Essaouira or Agadir, and interactive experiences like cooking classes and pottery workshops.";
    if (text.includes("season") || text.includes("weather") || text.includes("when"))
      return "Spring (March–May) and autumn (September–November) are the best seasons for Morocco — great for medinas, mountains, and Sahara transitions.";
    if (text.includes("budget") || text.includes("cheap") || text.includes("affordable"))
      return "Budget travelers can stay in hostels/basic riads (200–400 MAD/night), eat at local markets, and take shared transport.";
    if (text.includes("fes") || text.includes("fez"))
      return "Fes is Morocco's cultural capital. Must-sees: the Medina (UNESCO), Bou Inania Madrasa, tanneries, and the Jewish Quarter. Plan 2–3 days minimum.";
    if (text.includes("chefchaouen") || text.includes("blue"))
      return "Chefchaouen is perfect for 1–2 days. Wander blue streets, hike Ras El Maa waterfall, and enjoy rooftop dining with Rif Mountains views.";
    if (text.includes("food") || text.includes("eat") || text.includes("cuisine"))
      return "Must-try: tagine, couscous (Friday tradition), pastilla, harira soup, msemen, and mint tea. Don't miss Jemaa el-Fna food stalls in Marrakech.";
    if (text.includes("riad") || text.includes("hotel") || text.includes("stay"))
      return "Riads (traditional courtyard houses) are the quintessential Morocco stay. Book in medina areas for full immersion. Luxury riads: 800–2500 MAD/night.";
    if (text.includes("essaouira") || text.includes("coast") || text.includes("beach"))
      return "Essaouira offers Atlantic breezes, a charming fishing port, and excellent windsurfing. Great 2-day escape from Marrakech (3h drive).";
    if (text.includes("atlas") || text.includes("mountain") || text.includes("trek"))
      return "The Atlas Mountains offer stunning trekking. Toubkal (4167m) is North Africa's highest peak. Day trips from Marrakech visit Ourika Valley or Imlil.";
    if (text.includes("tifinagh") || text.includes("amazigh") || text.includes("berber"))
      return "Amazigh culture is Morocco's indigenous heritage. Learn Tifinagh script on AMUDUX, explore Berber villages in the Atlas, and discover ancient traditions.";
    if (text.includes("casablanca") || text.includes("casa"))
      return "Casablanca is Morocco's economic hub. Visit Hassan II Mosque (one of the world's largest), the Corniche, and the Art Deco medina. 1–2 days is ideal.";
    if (text.includes("rabat") || text.includes("capital"))
      return "Rabat is Morocco's capital and a UNESCO World Heritage site. See the Kasbah des Oudayas, Chellah ruins, and the Royal Palace. Budget 1–2 days.";
    if (text.includes("tangier") || text.includes("tanger"))
      return "Tangier has a cosmopolitan energy unlike any Moroccan city. Visit Cap Spartel, the Kasbah Museum, and Café Hafa with legendary ocean views.";
    return "I recommend balancing city culture, nature, and one signature local experience daily. I can tailor a route by budget and travel style — just tell me more!";
  } catch {
    return "I'm here to help plan your Morocco trip. Ask about specific cities, seasons, or travel styles!";
  }
};

/* Typing indicator dots */
function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-3 py-2.5">
      {[0, 0.2, 0.4].map((delay, i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.8, delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

function FloatingAiAssistant() {
  const [open, setOpen] = useState(false);
  const [typing, setTyping] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState(() => {
    const saved = safeGet(CHAT_STORAGE_KEY, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : [WELCOME_MESSAGE];
  });
  const messagesEndRef = useRef(null);
  const isSending = useRef(false);
  const inputRef = useRef(null);

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("amudux:assistant:open", handler);
    return () => window.removeEventListener("amudux:assistant:open", handler);
  }, []);

  useEffect(() => {
    if (messages.length > 1) {
      safeSet(CHAT_STORAGE_KEY, messages.slice(-50));
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  // Focus input when chat opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [open]);

  const sendPrompt = async (value) => {
    if (isSending.current || typing) return;
    const nextPrompt = (value || prompt || "").trim();
    if (!nextPrompt) return;

    isSending.current = true;
    setMessages((prev) => [...prev, { role: "user", text: nextPrompt }]);
    setPrompt("");
    setTyping(true);

    try {
      await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 600));
      const reply = getAiReply(nextPrompt);
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Something went wrong — please try again!" },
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
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="w-[340px] overflow-hidden rounded-3xl border border-white/[0.1] bg-background/85 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:w-[380px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.06] p-3.5">
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-white/[0.08]">
                  <Bot className="h-4 w-4 text-cyan-400" />
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-background bg-emerald-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Ask Morocco AI</p>
                  <p className="text-[10px] text-muted-foreground">Concierge mode · Online</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={clearChat}
                  title="Clear chat"
                  className="flex h-7 w-7 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-white/[0.06] hover:text-foreground"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="flex h-7 w-7 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-white/[0.06] hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="max-h-[320px] space-y-2 overflow-y-auto p-3.5">
              {messages.map((msg, i) => (
                <motion.div
                  key={`${msg?.role}-${i}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg?.role === "assistant"
                      ? "bg-white/[0.06] text-foreground rounded-tl-sm"
                      : "ml-auto bg-gradient-to-br from-cyan-500/20 to-purple-500/15 text-foreground border border-white/[0.08] rounded-tr-sm"
                  }`}
                >
                  {msg?.text || "…"}
                </motion.div>
              ))}

              {/* Typing indicator */}
              <AnimatePresence>
                {typing && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="max-w-[60px] rounded-2xl rounded-tl-sm bg-white/[0.06]"
                  >
                    <TypingDots />
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Quick prompts */}
            <div className="border-t border-white/[0.06] px-3.5 pt-2.5 pb-0">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    disabled={typing}
                    onClick={() => sendPrompt(item)}
                    className="rounded-full border border-white/[0.08] px-2.5 py-1 text-[10px] text-muted-foreground transition hover:border-white/[0.16] hover:bg-white/[0.05] hover:text-foreground disabled:opacity-40"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="flex items-center gap-2 p-3.5 pt-2">
              <Input
                ref={inputRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask about Morocco trips…"
                disabled={typing}
                className="h-9 text-xs bg-white/[0.04] border-white/[0.08] focus:border-cyan-400/30 rounded-xl"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendPrompt();
                  }
                }}
              />
              <button
                onClick={() => sendPrompt()}
                disabled={typing || !prompt.trim()}
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/80 to-purple-500/80 text-white transition-all hover:from-cyan-500 hover:to-purple-500 disabled:opacity-40"
              >
                <SendHorizonal className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger button */}
      <motion.button
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-500 text-white shadow-xl shadow-cyan-500/30 transition-all"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
              <X className="h-5 w-5" />
            </motion.span>
          ) : (
            <motion.span key="chat" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.7, opacity: 0 }} transition={{ duration: 0.15 }}>
              <MessageCircle className="h-5 w-5" />
            </motion.span>
          )}
        </AnimatePresence>
        {/* Unread dot */}
        {!open && (
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-400 text-[8px] font-bold text-white">
            AI
          </span>
        )}
      </motion.button>
    </div>
  );
}

export default FloatingAiAssistant;
