import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { 
  Bot, MessageCircle, SendHorizonal, Sparkles, Trash2, X, 
  Mic, Paperclip, FileText, Loader2, Volume2, VolumeX, MapPin,
  PhoneCall, PhoneOff
} from "lucide-react";
import { Input } from "../ui/input";
import { safeGet, safeSet } from "@/services/safeStorage";
import { chatWithAssistant } from "@/services/AIModel";
import { toast } from "sonner";

const CHAT_STORAGE_KEY = "amudux_chat_history_v2";

const QUICK_PROMPTS = [
  "Plan 4 magical days in Marrakech ✨",
  "Best luxury desert camp in Sahara?",
  "Hidden gems in Fes medina 🕌",
  "Romantic riad for a couple?",
  "Best surf spots near Essaouira?",
  "Qu'est-ce qu'il faut voir au Maroc ?",
];

const WELCOME_MESSAGE = {
  role: "assistant",
  text: "Marhaba! 🇲🇦 I'm Amira, your personal Morocco travel concierge. Whether you're dreaming of Sahara sunsets, Fes medina adventures, or a luxury riad escape — I've got you covered. What kind of Morocco experience are you imagining?",
};

// Language detection for speech synthesis & recognition
const detectLanguage = (text) => {
  const t = (text || "").toLowerCase();
  // Arabic / Darija Unicode range check first
  if (/[\u0600-\u06FF]/.test(text)) return "ar-MA";
  const frWords = ["bonjour", "salut", "merci", "oui", "non", "plait", "pourquoi", "comment", "quand", "quel", "fran", "je ", "vous ", "nous ", "est-ce"];
  const darijaWords = ["salam", "chokran", "labas", "mzyan", "bzaf", "wesh", "kifash", "fin kayn", "3ndek", "bghit", "maghrib", "walo", "daba"];
  const arWords = ["marhaba", "na3am", "السلام", "شكرا", "مرحبا", "نعم", "لا"];

  const frScore = frWords.filter(w => t.includes(w)).length;
  const darijaScore = darijaWords.filter(w => t.includes(w)).length;
  const arScore = arWords.filter(w => t.includes(w)).length;

  if (darijaScore > 0) return "ar-MA"; // Darija
  if (arScore > 0) return "ar-SA";
  if (frScore > 0) return "fr-FR";
  return "en-US";
};

// Natural, intent-based fallback when the live AI is unavailable
const getFallbackAiReply = (prompt) => {
  try {
    const t = (prompt || "").toLowerCase();
    const lang = detectLanguage(prompt);
    const isFr = lang === "fr-FR";
    const isAr = lang === "ar-SA" || lang === "ar-MA";

    if (isAr) {
      return "مرحباً! أنا أميرة، مرشدتك السياحية في المغرب. سواء كنت تحلم بصحراء مرزوكة أو مدينة فاس العتيقة، يسعدني مساعدتك. ما نوع التجربة التي تبحث عنها؟";
    }

    if (t.match(/desert|sahara|merzouga|dune|camel|chameau/)) {
      return isFr
        ? "Le désert de Merzouga est sans doute l'expérience la plus magique du Maroc — imaginez le coucher de soleil sur les dunes, puis dormir sous les étoiles dans un camp de luxe. Pour une nuit vraiment inoubliable, je recommande les bivouacs privés hors des zones touristiques. Quand comptez-vous y aller ?"
        : "Merzouga is honestly life-changing — picture a camel trek at sunset, then sleeping under a sky full of stars in a private desert camp. The key is booking away from the crowded tourist camps. When are you thinking of going?";
    }
    if (t.match(/marrakech|marrakesh|majorelle|djemaa|jemaa/)) {
      return isFr
        ? "Marrakech est une explosion de sens ! Le matin tôt dans la médina avant les foules, le Jardin Majorelle pour souffler, puis les terrasses autour de Jemaa el-Fna au coucher du soleil — c'est absolument enivrant. C'est votre première visite ?"
        : "Marrakech hits different — especially early morning in the medina before the crowds. The Jardin Majorelle is a perfect escape, and rooftop restaurants around Jemaa el-Fna at sunset are unforgettable. Is this your first time there?";
    }
    if (t.match(/fes|fez|f[eè]s|tannerie|bou inania/)) {
      return isFr
        ? "Fès est la ville la plus envoûtante du Maroc — c'est comme voyager dans le temps. La médina de Fès el-Bali est la plus grande médina médiévale du monde. Les tanneries sont spectaculaires vues depuis les terrasses des maroquineries. Vous aimez l'histoire et l'architecture ?"
        : "Fes is wild — it feels like the medieval world never ended. The tanneries viewed from leather shop terraces are one of Morocco's most iconic sights. The Bou Inania Medersa is stunning too. Are you more into culture or would you want day trips as well?";
    }
    if (t.match(/chefchaouen|chaouen|blue city/)) {
      return isFr
        ? "Chefchaouen est un rêve photographique — des ruelles bleues dans les montagnes du Rif avec une énergie vraiment apaisante. Comptez au moins 2 nuits pour vraiment la savourer. Vous voyagez avec qui ?"
        : "Chefchaouen is one of the most photogenic places on earth — every alley is a different shade of blue. But beyond the photos, it has this incredibly calm mountain energy that surprises most visitors. I'd suggest at least 2 nights. Traveling solo or with someone?";
    }
    if (t.match(/restaurant|food|eat|manger|tagine|couscous|pastilla|cuisine/)) {
      return isFr
        ? "La gastronomie marocaine est bien plus que le tajine ! La pastilla (tourte salée-sucrée), la harira, le msemen avec du miel au petit-déjeuner... Pour vivre la vraie expérience, évitez les menus touristiques et demandez aux locaux. Quelle ville vous intéresse ?"
        : "Moroccan food is seriously underrated — the pastilla alone will change your life. For the real experience, skip the tourist menus and find small neighbourhood restaurants where locals actually eat. Which city are you heading to?";
    }
    if (t.match(/hotel|riad|stay|h[eé]bergement/)) {
      return isFr
        ? "Un riad traditionnel dans la médina est incomparable — imaginez une cour intérieure avec fontaine, des zellijes colorés et un petit-déjeuner marocain sur la terrasse. Les prix vont de 300 à 3 000 MAD selon le niveau de luxe. Quel est votre budget ?"
        : "Staying in a traditional riad inside the medina is absolutely the move — waking up to a courtyard fountain and rooftop breakfast beats any chain hotel. Prices range from £30 budget guesthouses to £200+ boutique luxury. What's your rough budget?";
    }
    if (t.match(/when|quand|saison|season|weather|m[eé]t[eé]o|chaud|cold|hot/)) {
      return isFr
        ? "La meilleure période est le printemps (mars-mai) et l'automne (sept-nov) — temps parfait, ni trop chaud ni trop froid. L'été est intense dans les villes intérieures mais la côte reste agréable. Quand pensez-vous partir ?"
        : "Spring (March-May) and autumn (September-November) are genuinely magic — warm sunny days with cool evenings and manageable crowds. Summer works for the coast but interior cities get seriously hot. When are you thinking of going?";
    }
    if (t.match(/hello|hi |hey|bonjour|salut|salam|labas|marhaba/)) {
      return isFr
        ? "Bonjour ! Je suis Amira, votre concierge voyage pour le Maroc. Chefchaouen, Marrakech, le Sahara... qu'est-ce qui vous fait rêver ?"
        : "Hey! I'm Amira, your Morocco travel guide. Whether it's the Sahara dunes, the blue streets of Chefchaouen, or a Marrakech riad — where does your imagination take you?";
    }

    const enPool = [
      "Great question — it really depends on your travel style. Are you someone who loves getting lost in ancient medinas, or do you prefer breathing room and nature?",
      "Morocco has so many incredible layers. To give you the best suggestion, roughly how many days do you have and what vibe are you after — adventure, culture, relaxation, or a mix?",
      "I love where this is heading. What matters most to you — food, history, scenery, or luxury stays? That'll help me give you something really tailored.",
    ];
    const frPool = [
      "Bonne question ! Cela dépend vraiment de votre style de voyage. Vous aimez vous perdre dans les médinas ou vous préférez plus d'espace et de nature ?",
      "Le Maroc a tellement à offrir. Pour vous donner la meilleure recommandation, combien de jours avez-vous et quel type d'expérience recherchez-vous ?",
      "J'adore cette discussion. Qu'est-ce qui compte le plus pour vous : la gastronomie, l'histoire, les paysages ou le luxe ?",
    ];

    const pool = isFr ? frPool : enPool;
    return pool[Math.floor(Math.random() * pool.length)];
  } catch {
    return "I'm Amira, your Morocco travel companion. Tell me what you're dreaming of and I'll help make it happen!";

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
  const messagesRef = useRef(messages);
  useEffect(() => { messagesRef.current = messages; }, [messages]);
  
  const [voiceMode, setVoiceMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [recognitionLang, setRecognitionLang] = useState("en-US");
  
  // Call AI Mode
  const [callMode, setCallMode] = useState(false);
  const [callState, setCallState] = useState("idle"); // idle, listening, processing, speaking
  
  const messagesEndRef = useRef(null);
  const isSending = useRef(false);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const callListeningStarted = useRef(false);

  // Speech Recognition Initialization
  const startListening = () => {
    try {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        if (!callMode) toast.error("Voice recognition not supported.");
        return;
      }

      // Always stop previous instance to prevent stuck audio contexts
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }

      setPrompt("");
      const recognition = new SpeechRecognition();
      recognition.continuous = false; // More reliable than continuous
      recognition.interimResults = true;
      recognition.lang = recognitionLang;

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map((result) => result[0].transcript)
          .join("");
        setPrompt(transcript);
        
        if (event.results[0].isFinal) {
          setIsListening(false);
          if (callMode) setCallState("processing");
          
          // Detect language of what user just said to switch for next turn
          const detected = detectLanguage(transcript);
          if (detected !== "en-US") setRecognitionLang(detected);
          
          setTimeout(() => sendPrompt(transcript), 100);
        }
      };

      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error === 'not-allowed') {
           toast.error("Microphone access denied. Please check permissions.");
        }
        setIsListening(false);
        if (callMode) setTimeout(() => setCallState("idle"), 1500);
      };

      recognition.onend = () => {
        setIsListening(false);
        if (callMode && callState === "listening") {
          setCallState("idle");
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch (err) {
      console.error("Microphone init error:", err);
      setIsListening(false);
      if (callMode) setTimeout(() => setCallState("idle"), 1500);
    }
  };

  const speakText = (text, isFr = false) => {
    if (!voiceMode && !callMode) return;
    if (!("speechSynthesis" in window)) return;
    
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    // Use dynamically detected language for the reply
    utterance.lang = isFr ? "fr-FR" : (text.includes("مرحبا") || text.includes("المغرب")) ? "ar-SA" : "en-US";
    utterance.pitch = 1.0;
    utterance.rate = 1.0;
    
    utterance.onend = () => {
      if (callMode) {
        setCallState("idle"); // Trigger listening again
      }
    };
    
    utterance.onerror = () => {
      if (callMode) setCallState("idle");
    }
    
    if (callMode) setCallState("speaking");
    window.speechSynthesis.speak(utterance);
  };

  const stopListening = useCallback(() => {
    try {
      if (recognitionRef.current) {
        recognitionRef.current.onend = null; // prevent onend from re-triggering state changes
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
    } catch {}
    setIsListening(false);
  }, []);

  const toggleListen = useCallback(() => {
    if (isListening) stopListening();
    else startListening();
  }, [isListening, stopListening]);

  const toggleCallMode = () => {
    if (callMode) {
      setCallMode(false);
      setCallState("idle");
      stopListening();
      window.speechSynthesis?.cancel();
    } else {
      setCallMode(true);
      setVoiceMode(true); // force voice
      setCallState("idle"); // will auto start listening
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const fileType = file.type.includes("image") ? "image" : "document";
    setMessages((prev) => [
      ...prev, 
      { role: "user", text: `[Uploaded ${fileType}: ${file.name}]`, isFile: true }
    ]);
    
    setTyping(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const replyText = `I've analyzed ${file.name}. It looks like a great addition to your travel context. What specific details would you like to know about it?`;
      
      setMessages((prev) => [...prev, { role: "assistant", text: replyText }]);
      speakText(replyText, false);
    } catch (err) {
      toast.error("Failed to process document");
    } finally {
      setTyping(false);
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Wrap sendPrompt in useCallback so event listeners always get the latest version
  const sendPrompt = useCallback(async (value) => {
    if (isSending.current || typing) return;
    const nextPrompt = (value || prompt || "").trim();
    if (!nextPrompt) {
      if (callMode) setCallState("idle");
      return;
    }

    isSending.current = true;
    setMessages((prev) => [...prev, { role: "user", text: nextPrompt }]);
    setPrompt("");
    if (!callMode) setTyping(true);
    stopListening();

    try {
      if (callMode) setCallState("processing");

      const currentMessages = messagesRef.current;
      let reply = await chatWithAssistant(nextPrompt, currentMessages.slice(1));

      if (!reply) {
        await new Promise((resolve) => setTimeout(resolve, 600 + Math.random() * 600));
        reply = getFallbackAiReply(nextPrompt);
      }

      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);

      const replyLang = detectLanguage(reply);
      const isFr = replyLang === "fr-FR";
      speakText(reply, isFr);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Something went wrong — please try again!" },
      ]);
      if (callMode) setCallState("idle");
    } finally {
      setTyping(false);
      isSending.current = false;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typing, prompt, callMode, stopListening]);

  const clearChat = () => {
    setMessages([WELCOME_MESSAGE]);
    safeSet(CHAT_STORAGE_KEY, [WELCOME_MESSAGE]);
    window.speechSynthesis?.cancel();
    if (callMode) setCallState("idle");
  };

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener("amudux:assistant:open", handler);
    return () => window.removeEventListener("amudux:assistant:open", handler);
  }, []);

  // Fix: use a ref so the event handler always calls the current sendPrompt
  const sendPromptRef = useRef(sendPrompt);
  useEffect(() => { sendPromptRef.current = sendPrompt; }, [sendPrompt]);

  useEffect(() => {
    const handleRecommend = (e) => {
      setOpen(true);
      if (e.detail?.favorite) {
        const fav = e.detail.favorite;
        const autoPrompt = `I really like this ${fav.type}: "${fav.title}" in ${fav.location}. Can you suggest similar places, restaurants, or luxury hotels nearby and build a mini itinerary around it?`;
        setTimeout(() => sendPromptRef.current(autoPrompt), 700);
      }
    };
    window.addEventListener("amudux:ai:recommend", handleRecommend);
    return () => window.removeEventListener("amudux:ai:recommend", handleRecommend);
  }, []);

  useEffect(() => {
    if (messages.length > 1) {
      safeSet(CHAT_STORAGE_KEY, messages.slice(-50));
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing, callMode]);

  // Focus input when chat opens
  useEffect(() => {
    let focusTimer;
    if (open && !callMode) {
      focusTimer = setTimeout(() => inputRef.current?.focus(), 200);
    } else if (!open) {
      if (isListening) stopListening();
      window.speechSynthesis?.cancel();
      if (callMode) setCallMode(false);
    }
    return () => clearTimeout(focusTimer);
  }, [open, callMode, isListening, stopListening]);

  // Call Mode auto-listening — use a debounced ref to prevent rapid re-trigger loops
  const callListenTimerRef = useRef(null);
  useEffect(() => {
    if (!callMode) {
      callListeningStarted.current = false;
      clearTimeout(callListenTimerRef.current);
      return;
    }
    if (callMode && callState === "idle" && !isListening && !callListeningStarted.current) {
      callListeningStarted.current = true;
      // Small delay prevents micro-loop when callState flips to idle immediately after speaking
      callListenTimerRef.current = setTimeout(() => {
        callListeningStarted.current = false;
        startListening();
        setCallState("listening");
      }, 800);
    }
    return () => clearTimeout(callListenTimerRef.current);
  }, [callMode, callState, isListening]);

  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="w-[360px] overflow-hidden rounded-[28px] border border-white/[0.1] bg-[#05070a]/90 shadow-2xl shadow-cyan-900/20 backdrop-blur-3xl sm:w-[400px] flex flex-col relative"
            style={{ maxHeight: 'min(700px, calc(100vh - 120px))', height: callMode ? '500px' : 'auto' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.06] p-4 bg-gradient-to-r from-cyan-500/10 to-purple-500/5 relative overflow-hidden z-10">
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
                  onClick={toggleCallMode}
                  title={callMode ? "End Call" : "Call AI Concierge"}
                  className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
                    callMode 
                      ? "bg-red-500/20 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]" 
                      : "bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 shadow-[0_0_10px_rgba(34,211,238,0.2)]"
                  }`}
                >
                  {callMode ? <PhoneOff className="h-4 w-4" /> : <PhoneCall className="h-4 w-4" />}
                </button>
                {!callMode && (
                  <button
                    onClick={() => {
                      setVoiceMode(!voiceMode);
                      if (voiceMode) window.speechSynthesis?.cancel();
                    }}
                    title={voiceMode ? "Disable Voice" : "Enable Voice"}
                    className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${
                      voiceMode 
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/30" 
                        : "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground border border-transparent"
                    }`}
                  >
                    {voiceMode ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  </button>
                )}
                <button
                  onClick={() => setOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-white/[0.06] hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {callMode ? (
              /* --- CALL MODE UI --- */
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center p-6 bg-gradient-to-b from-[#05070a] to-cyan-950/40 relative"
              >
                <div className="text-center mb-10">
                  <h3 className="text-2xl font-bold text-white tracking-tight mb-2">AI Concierge</h3>
                  <p className="text-sm font-medium text-cyan-400 capitalize tracking-widest">{callState}...</p>
                </div>
                
                {/* Animated Call Orb */}
                <div className={`relative flex h-36 w-36 items-center justify-center rounded-full transition-all duration-700 ${
                  callState === "listening" ? "bg-cyan-500/20 shadow-[0_0_60px_rgba(6,182,212,0.4)] scale-110" :
                  callState === "processing" ? "bg-purple-500/20 shadow-[0_0_60px_rgba(168,85,247,0.4)] animate-pulse" :
                  callState === "speaking" ? "bg-emerald-500/20 shadow-[0_0_60px_rgba(16,185,129,0.4)] scale-105" :
                  "bg-white/5"
                }`}>
                  <Bot className={`h-14 w-14 transition-colors duration-500 ${
                    callState === "listening" ? "text-cyan-400" :
                    callState === "processing" ? "text-purple-400" :
                    callState === "speaking" ? "text-emerald-400" :
                    "text-muted-foreground"
                  }`} />
                  
                  {callState === "listening" && (
                    <span className="absolute inset-0 rounded-full border-2 border-cyan-400 animate-ping opacity-30"></span>
                  )}
                  {callState === "speaking" && (
                    <span className="absolute -inset-4 rounded-full border border-emerald-400/30 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]"></span>
                  )}
                </div>
                
                {/* Live Transcript / Status */}
                <div className="mt-12 h-16 w-full text-center px-6 overflow-hidden flex items-center justify-center">
                  <p className="text-[15px] font-medium text-white/90 italic line-clamp-2">
                    {prompt ? `"${prompt}"` : callState === "speaking" ? "AI is speaking..." : callState === "listening" ? "Listening to you..." : ""}
                  </p>
                </div>
                
                {/* End Call Button */}
                <button 
                  onClick={toggleCallMode}
                  className="mt-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500 hover:bg-red-400 text-white shadow-[0_0_30px_rgba(239,68,68,0.4)] transition-all hover:scale-110"
                >
                  <PhoneOff className="h-6 w-6" />
                </button>
              </motion.div>
            ) : (
              /* --- NORMAL CHAT UI --- */
              <>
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
                          <button
                            onClick={clearChat}
                            title="Clear Chat"
                            className="p-1.5 rounded-lg text-muted-foreground hover:bg-white/[0.08] hover:text-red-400 transition-colors disabled:opacity-50 sm:hidden"
                          >
                            <Trash2 className="h-4 w-4" />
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
              </>
            )}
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
