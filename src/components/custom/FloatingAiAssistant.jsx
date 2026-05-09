import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { 
  Bot, MessageCircle, SendHorizonal, Sparkles, Trash2, X, 
  Mic, Paperclip, FileText, Loader2, Volume2, VolumeX, MapPin
} from "lucide-react";
import { Input } from "../ui/input";
import { safeGet, safeSet } from "@/service/safeStorage";
import { toast } from "sonner";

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
  text: "Welcome to AMUDUX AI. I'm your premium travel concierge. How can I perfect your Morocco journey today?",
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
    if (text.includes("add") && (text.includes("trip") || text.includes("planner")))
      return "I've added those suggestions to your active trip planner! You can view them in the dashboard.";
    return "I recommend balancing city culture, nature, and one signature local experience daily. I can tailor a route by budget and travel style — just tell me more!";
  } catch {
    return "I'm here to help plan your Morocco trip. Ask about specific cities, seasons, or travel styles!";
  }
};

/* Typing indicator dots */
function TypingDots() {
  return (
    <div className="flex items-center gap-1.5 px-3 py-3">
      {[0, 0.2, 0.4].map((delay, i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-cyan-400"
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
  
  const [voiceMode, setVoiceMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  const messagesEndRef = useRef(null);
  const isSending = useRef(false);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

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
    } else {
      if (isListening) stopListening();
      window.speechSynthesis?.cancel();
    }
  }, [open]);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = "en-US";

        recognition.onresult = (event) => {
          const transcript = Array.from(event.results)
            .map((result) => result[0].transcript)
            .join("");
          setPrompt(transcript);
          
          if (event.results[0].isFinal) {
            setIsListening(false);
            sendPrompt(transcript);
          }
        };

        recognition.onerror = (event) => {
          console.error("Speech recognition error:", event.error);
          setIsListening(false);
          toast.error("Microphone error. Please try again.");
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, []);

  const speakText = (text) => {
    if (!voiceMode || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.pitch = 1.0;
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const toggleListen = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const startListening = () => {
    try {
      if (recognitionRef.current) {
        setPrompt("");
        recognitionRef.current.start();
        setIsListening(true);
      } else {
        toast.error("Voice recognition not supported in this browser.");
      }
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    
    // Add user message for upload
    const fileType = file.type.includes("image") ? "image" : "document";
    setMessages((prev) => [
      ...prev, 
      { role: "user", text: `[Uploaded ${fileType}: ${file.name}]`, isFile: true }
    ]);
    
    // Simulate AI processing the file
    setTyping(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const replyText = `I've analyzed ${file.name}. It looks like a great addition to your travel context. What specific details would you like to know about it?`;
      
      setMessages((prev) => [...prev, { role: "assistant", text: replyText }]);
      speakText(replyText);
    } catch (err) {
      toast.error("Failed to process document");
    } finally {
      setTyping(false);
      setIsUploading(false);
      // Reset input
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const sendPrompt = async (value) => {
    if (isSending.current || typing) return;
    const nextPrompt = (value || prompt || "").trim();
    if (!nextPrompt) return;

    isSending.current = true;
    setMessages((prev) => [...prev, { role: "user", text: nextPrompt }]);
    setPrompt("");
    setTyping(true);
    
    if (isListening) stopListening();

    try {
      await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 800));
      const reply = getAiReply(nextPrompt);
      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
      speakText(reply);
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
    window.speechSynthesis?.cancel();
  };

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="w-[360px] overflow-hidden rounded-[28px] border border-white/[0.1] bg-[#05070a]/90 shadow-2xl shadow-cyan-900/20 backdrop-blur-3xl sm:w-[400px] flex flex-col"
            style={{ maxHeight: 'min(700px, calc(100vh - 120px))' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.06] p-4 bg-gradient-to-r from-cyan-500/10 to-purple-500/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2" />
              <div className="flex items-center gap-3">
                <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-cyan-400/20 shadow-[0_0_15px_rgba(34,211,238,0.15)]">
                  <Bot className="h-5 w-5 text-cyan-400" />
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#05070a] bg-emerald-400 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-bold bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">AMUDUX Concierge</h3>
                  <p className="text-[10px] text-cyan-300 font-medium tracking-wide uppercase">AI Travel Assistant</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setVoiceMode(!voiceMode);
                    if (voiceMode) window.speechSynthesis?.cancel();
                  }}
                  title={voiceMode ? "Disable Voice" : "Enable Voice"}
                  className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
                    voiceMode 
                      ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-[0_0_10px_rgba(34,211,238,0.2)]" 
                      : "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground border border-transparent"
                  }`}
                >
                  {voiceMode ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>
                <button
                  onClick={clearChat}
                  title="Clear chat"
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-white/[0.06] hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-white/[0.06] hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4 scrollbar-hide">
              {messages.map((msg, i) => (
                <motion.div
                  key={`${msg?.role}-${i}`}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className={`flex flex-col max-w-[88%] ${msg?.role === "user" ? "ml-auto items-end" : "items-start"}`}
                >
                  <div className={`rounded-2xl px-4 py-3 text-[13px] leading-relaxed shadow-sm ${
                    msg?.role === "assistant"
                      ? "bg-white/[0.05] border border-white/[0.08] text-white/90 rounded-tl-sm backdrop-blur-md"
                      : "bg-gradient-to-br from-cyan-600 to-cyan-500 text-white rounded-tr-sm shadow-[0_4px_15px_rgba(6,182,212,0.2)]"
                  }`}>
                    {msg?.isFile ? (
                      <div className="flex items-center gap-2 font-medium">
                        <FileText className="h-4 w-4 opacity-80" />
                        {msg.text}
                      </div>
                    ) : (
                      msg?.text || "…"
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Typing indicator */}
              <AnimatePresence>
                {typing && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="max-w-[70px] rounded-2xl rounded-tl-sm bg-white/[0.05] border border-white/[0.08] backdrop-blur-md"
                  >
                    <TypingDots />
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={messagesEndRef} className="h-1" />
            </div>

            {/* Quick prompts */}
            <div className="border-t border-white/[0.06] px-4 pt-3 pb-0 bg-background/50">
              <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide mask-fade-right">
                {QUICK_PROMPTS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    disabled={typing || isListening}
                    onClick={() => sendPrompt(item)}
                    className="flex-shrink-0 whitespace-nowrap rounded-full border border-white/[0.1] bg-white/[0.02] px-3 py-1.5 text-[11px] font-medium text-white/70 transition-all hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-300 disabled:opacity-40"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Area */}
            <div className="p-4 pt-2 bg-background/50 relative">
              {/* Listening Indicator */}
              <AnimatePresence>
                {isListening && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }}
                    className="absolute -top-8 left-0 right-0 flex justify-center pointer-events-none"
                  >
                    <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-2 backdrop-blur-md">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                      </span>
                      Listening...
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex items-end gap-2 relative">
                {/* Hidden File Input */}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*,.pdf,.doc,.docx"
                  onChange={handleFileUpload}
                />
                
                <div className="flex-1 bg-white/[0.03] border border-white/[0.08] focus-within:border-cyan-400/40 focus-within:bg-white/[0.05] rounded-2xl flex flex-col transition-all overflow-hidden">
                  <Input
                    ref={inputRef}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={isListening ? "Listening..." : "Ask your travel concierge..."}
                    disabled={typing || isUploading}
                    className="h-11 text-[13px] bg-transparent border-0 focus-visible:ring-0 px-4 py-3 placeholder:text-muted-foreground/70"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendPrompt();
                      }
                    }}
                  />
                  
                  {/* Action Toolbar Inside Input */}
                  <div className="flex items-center justify-between px-2 pb-2">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={typing || isUploading}
                        title="Upload Document/Image"
                        className="p-1.5 rounded-lg text-muted-foreground hover:bg-white/[0.08] hover:text-white transition-colors disabled:opacity-50"
                      >
                        {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
                      </button>
                      <button
                        title="Add Map Context"
                        className="p-1.5 rounded-lg text-muted-foreground hover:bg-white/[0.08] hover:text-cyan-400 transition-colors disabled:opacity-50"
                      >
                        <MapPin className="h-4 w-4" />
                      </button>
                    </div>
                    
                    <button
                      onClick={toggleListen}
                      className={`p-1.5 rounded-lg transition-all ${
                        isListening 
                          ? "bg-red-500/20 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)]" 
                          : "text-muted-foreground hover:bg-white/[0.08] hover:text-white"
                      }`}
                    >
                      {isListening ? <Mic className="h-4 w-4 animate-pulse" /> : <Mic className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => sendPrompt()}
                  disabled={typing || !prompt.trim()}
                  className="flex h-[76px] w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-cyan-500 text-white transition-all hover:bg-cyan-400 disabled:opacity-40 disabled:hover:bg-cyan-500 shadow-[0_0_20px_rgba(6,182,212,0.2)]"
                >
                  <SendHorizonal className="h-5 w-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trigger button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((prev) => !prev)}
        className="relative flex h-16 w-16 items-center justify-center rounded-[22px] bg-gradient-to-br from-cyan-500 to-purple-600 text-white shadow-2xl shadow-cyan-500/30 transition-all border border-white/10"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
              <X className="h-6 w-6" />
            </motion.span>
          ) : (
            <motion.span key="chat" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.7, opacity: 0 }} transition={{ duration: 0.2 }}>
              <Sparkles className="h-6 w-6" />
            </motion.span>
          )}
        </AnimatePresence>
        {/* Unread dot */}
        {!open && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-400 border-[2px] border-background">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping"></span>
          </span>
        )}
      </motion.button>
    </div>
  );
}

export default FloatingAiAssistant;
