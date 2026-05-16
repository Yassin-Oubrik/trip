import { useMemo, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BadgeCheck, BookOpen, Brain, Check, Gamepad2,
  RotateCcw, Sparkles, Volume2, X, Zap
} from "lucide-react";
import { safeGet, safeSet } from "@/services/safeStorage";

const STORAGE_KEY = "amudux_tifinagh_progress_v1";

const ALPHABET = [
  { latin: "A", tifinagh: "ⴰ", name: "ya", sound: "/a/" },
  { latin: "B", tifinagh: "ⴱ", name: "yab", sound: "/b/" },
  { latin: "D", tifinagh: "ⴷ", name: "yad", sound: "/d/" },
  { latin: "F", tifinagh: "ⴼ", name: "yaf", sound: "/f/" },
  { latin: "G", tifinagh: "ⴳ", name: "yag", sound: "/g/" },
  { latin: "H", tifinagh: "ⵀ", name: "yah", sound: "/h/" },
  { latin: "I", tifinagh: "ⵉ", name: "yi", sound: "/i/" },
  { latin: "K", tifinagh: "ⴽ", name: "yak", sound: "/k/" },
  { latin: "L", tifinagh: "ⵍ", name: "yal", sound: "/l/" },
  { latin: "M", tifinagh: "ⵎ", name: "yam", sound: "/m/" },
  { latin: "N", tifinagh: "ⵏ", name: "yan", sound: "/n/" },
  { latin: "R", tifinagh: "ⵔ", name: "yar", sound: "/r/" },
  { latin: "S", tifinagh: "ⵙ", name: "yas", sound: "/s/" },
  { latin: "T", tifinagh: "ⵜ", name: "yat", sound: "/t/" },
  { latin: "Y", tifinagh: "ⵢ", name: "yay", sound: "/y/" },
  { latin: "Z", tifinagh: "ⵣ", name: "yaz", sound: "/z/" },
];

const DEFAULT_PROGRESS = { mastered: [], xp: 0, streak: 0, achievements: [] };

const loadProgress = () => {
  const raw = safeGet(STORAGE_KEY, DEFAULT_PROGRESS);
  return {
    mastered: Array.isArray(raw?.mastered) ? raw.mastered : [],
    xp: Number.isFinite(raw?.xp) ? raw.xp : 0,
    streak: Number.isFinite(raw?.streak) ? raw.streak : 0,
    achievements: Array.isArray(raw?.achievements) ? raw.achievements : [],
  };
};

const buildQuizRound = (prevScore = 0) => {
  const index = Math.floor(Math.random() * ALPHABET.length);
  const answer = ALPHABET[index];
  const distractors = ALPHABET.filter((a) => a.latin !== answer.latin)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  const choices = [answer, ...distractors].sort(() => Math.random() - 0.5);
  return { index, score: prevScore, choices, answer, revealed: false, wasCorrect: null };
};

const TABS = [
  { key: "learn", label: "Alphabet", icon: BookOpen },
  { key: "quiz", label: "Quiz", icon: Gamepad2 },
  { key: "culture", label: "Culture", icon: Brain },
  { key: "converter", label: "Convert", icon: Sparkles },
];

function XPBadge({ amount }) {
  return (
    <motion.div
      initial={{ opacity: 1, y: 0, scale: 1 }}
      animate={{ opacity: 0, y: -32, scale: 1.2 }}
      transition={{ duration: 1, ease: "easeOut" }}
      className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 z-10 rounded-full bg-cyan-500/20 border border-cyan-400/30 px-2 py-0.5 text-xs font-bold text-cyan-300"
    >
      +{amount} XP
    </motion.div>
  );
}

function LearnTifinagh() {
  const [mode, setMode] = useState("learn");
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [progress, setProgress] = useState(loadProgress);
  const [answering, setAnswering] = useState(false);
  const [quiz, setQuiz] = useState(() => buildQuizRound(0));
  const [xpFlash, setXpFlash] = useState({});

  const filtered = useMemo(() => {
    const q = (query || "").toLowerCase().trim();
    return q
      ? ALPHABET.filter((item) =>
          item.latin.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          item.tifinagh.includes(q)
        )
      : ALPHABET;
  }, [query]);

  const safeXp = progress?.xp || 0;
  const level = Math.max(1, Math.floor(safeXp / 80) + 1);
  const nextLevelXp = level * 80;
  const xpProgress = Math.min(100, ((safeXp % 80) / 80) * 100);
  const safeMastered = Array.isArray(progress?.mastered) ? progress.mastered : [];

  const saveProgress = useCallback((next) => {
    setProgress(next);
    safeSet(STORAGE_KEY, next);
  }, []);

  const awardXp = useCallback((amount, key) => {
    const next = { ...progress, mastered: safeMastered, xp: safeXp + (amount || 0) };
    saveProgress(next);
    if (key) {
      setXpFlash((f) => ({ ...f, [key]: Date.now() }));
      setTimeout(() => setXpFlash((f) => { const n = {...f}; delete n[key]; return n; }), 1100);
    }
  }, [progress, safeXp, safeMastered, saveProgress]);

  const toggleMastered = useCallback((latin) => {
    if (!latin) return;
    const exists = safeMastered.includes(latin);
    const next = {
      ...progress,
      mastered: exists ? safeMastered.filter((x) => x !== latin) : [latin, ...safeMastered],
      xp: safeXp + (exists ? 0 : 5),
    };
    saveProgress(next);
  }, [progress, safeXp, safeMastered, saveProgress]);

  const resetProgress = useCallback(() => {
    saveProgress(DEFAULT_PROGRESS);
    setQuiz(buildQuizRound(0));
  }, [saveProgress]);

  const speak = (text) => {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.9;
      window.speechSynthesis.speak(utter);
    } catch { /* silent */ }
  };

  const converter = useMemo(() => {
    const map = new Map(ALPHABET.map((a) => [a.latin.toLowerCase(), a.tifinagh]));
    return (name || "").split("").map((ch) => map.get(ch.toLowerCase()) || ch).join("");
  }, [name]);

  const answerQuiz = (latin) => {
    if (quiz.revealed || answering) return;
    setAnswering(true);
    const correct = latin === quiz.answer?.latin;
    const updatedScore = (quiz.score || 0) + (correct ? 1 : 0);
    setQuiz((prev) => ({ ...prev, score: updatedScore, revealed: true, wasCorrect: correct, chosen: latin }));
    awardXp(correct ? 12 : 3);
    setTimeout(() => setAnswering(false), 900);
  };

  const nextQuiz = () => setQuiz((prev) => buildQuizRound(prev.score || 0));
  const startQuiz = () => { setQuiz(buildQuizRound(0)); setMode("quiz"); };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-8 md:px-8 pb-16">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel cinematic-gradient rounded-3xl p-6"
      >
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Learn Tifinagh</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              A premium gamified space. Level up with XP, quizzes, audio & culture.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={resetProgress} className="w-fit gap-2 self-start">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset progress
          </Button>
        </div>

        {/* Stats */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          {/* Level */}
          <div className="glass-panel p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Level</p>
            <p className="mt-1 text-3xl font-bold text-gradient">{level}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-500"
                initial={{ width: 0 }}
                animate={{ width: `${xpProgress}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
            <p className="mt-1.5 text-[10px] text-muted-foreground">{safeXp} / {nextLevelXp} XP</p>
          </div>

          {/* Mastered */}
          <div className="glass-panel p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Mastered</p>
            <p className="mt-1 text-3xl font-bold">
              <span className="text-gradient">{safeMastered.length}</span>
              <span className="text-lg text-muted-foreground">/{ALPHABET.length}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-0.5">
              {ALPHABET.map((a) => (
                <div
                  key={a.latin}
                  className={`h-1.5 w-1.5 rounded-full transition-colors ${safeMastered.includes(a.latin) ? "bg-cyan-400" : "bg-white/[0.06]"}`}
                />
              ))}
            </div>
          </div>

          {/* Quick actions */}
          <div className="glass-panel p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">Quick start</p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => setMode("learn")} className="gap-1.5 text-xs">
                <BookOpen className="h-3 w-3" />Learn
              </Button>
              <Button size="sm" variant="outline" onClick={startQuiz} className="gap-1.5 text-xs">
                <Gamepad2 className="h-3 w-3" />Quiz
              </Button>
              <Button size="sm" variant="outline" onClick={() => setMode("converter")} className="gap-1.5 text-xs">
                <Sparkles className="h-3 w-3" />Convert
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="glass-panel flex gap-1 p-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setMode(tab.key)}
              className={`relative flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium transition-all duration-200 ${
                active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {active && (
                <motion.div
                  layoutId="tab-bg"
                  className="absolute inset-0 rounded-xl bg-white/[0.08] border border-white/[0.08]"
                />
              )}
              <Icon className="relative h-3.5 w-3.5" />
              <span className="relative">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {/* Alphabet tab */}
        {mode === "learn" && (
          <motion.div
            key="learn"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <div className="glass-panel p-5">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-5">
                <div>
                  <h2 className="font-semibold">Alphabet explorer</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Tap letters to master them. Audio for pronunciation.
                  </p>
                </div>
                <div className="w-full md:max-w-xs">
                  <Input
                    placeholder="Search letters…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="h-9 text-xs bg-white/[0.03] border-white/[0.08]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {filtered.map((item, i) => {
                  const mastered = safeMastered.includes(item.latin);
                  const hasFlash = !!xpFlash[item.latin];
                  return (
                    <motion.div
                      key={item.latin}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.04, duration: 0.3 }}
                      whileHover={{ y: -3, scale: 1.02 }}
                      className="relative glass-panel p-4 transition-all duration-300"
                    >
                      {hasFlash && <XPBadge amount={5} />}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-4xl leading-none mb-2">{item.tifinagh}</p>
                          <p className="text-sm font-bold">{item.latin}</p>
                          <p className="text-[10px] text-muted-foreground">
                            {item.name} · {item.sound}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => speak(item.latin)}
                          className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] transition hover:bg-white/[0.1]"
                          aria-label="Pronounce"
                        >
                          <Volume2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                      </div>

                      <div className="mt-3 flex gap-2">
                        <button
                          onClick={() => toggleMastered(item.latin)}
                          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-[11px] font-medium transition-all duration-300 ${
                            mastered
                              ? "border-cyan-400/30 bg-cyan-500/10 text-cyan-300"
                              : "border-white/[0.08] bg-white/[0.03] text-muted-foreground hover:border-white/[0.15]"
                          }`}
                        >
                          {mastered ? (
                            <><Check className="h-3 w-3" /> Mastered</>
                          ) : (
                            <><BadgeCheck className="h-3 w-3" /> Mark</>
                          )}
                        </button>
                        <button
                          onClick={() => awardXp(2, item.latin)}
                          className="flex items-center gap-1 rounded-xl border border-white/[0.08] px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground transition hover:border-white/[0.15] hover:text-foreground"
                        >
                          <Zap className="h-3 w-3 text-amber-400" />
                          +2
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* Quiz tab */}
        {mode === "quiz" && (
          <motion.div
            key="quiz"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <div className="glass-panel p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="font-semibold">Quiz mode</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Match the Tifinagh letter to the Latin character.
                  </p>
                </div>
                <div className="glass-panel px-4 py-2 text-sm font-bold">
                  Score: <span className="text-gradient">{quiz.score || 0}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 items-center">
                {/* Letter display */}
                <motion.div
                  key={quiz.answer?.tifinagh}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="glass-panel flex flex-col items-center justify-center p-10 rounded-3xl"
                >
                  <p className="text-8xl leading-none">{quiz.answer?.tifinagh || "ⵣ"}</p>
                  <p className="mt-3 text-xs text-muted-foreground">What letter is this?</p>
                </motion.div>

                {/* Choices */}
                <div className="grid grid-cols-2 gap-3">
                  {(quiz.choices.length ? quiz.choices : ALPHABET.slice(0, 4)).map((choice) => {
                    const isCorrect = quiz.answer?.latin === choice.latin;
                    const isChosen = quiz.chosen === choice.latin;
                    const show = quiz.revealed;
                    return (
                      <motion.button
                        key={choice.latin}
                        whileHover={!show ? { scale: 1.03 } : {}}
                        whileTap={!show ? { scale: 0.97 } : {}}
                        type="button"
                        disabled={quiz.revealed || answering}
                        onClick={() => answerQuiz(choice.latin)}
                        className={`glass-panel rounded-2xl p-5 text-left transition-all duration-300 disabled:cursor-not-allowed ${
                          show
                            ? isCorrect
                              ? "border-cyan-400/40 bg-cyan-500/10"
                              : isChosen
                                ? "border-red-400/30 bg-red-500/8"
                                : "opacity-50"
                            : "hover:border-white/[0.15] hover:bg-white/[0.04]"
                        }`}
                      >
                        <p className="text-2xl font-bold">{choice.latin}</p>
                        <p className="text-xs text-muted-foreground mt-1">{choice.name}</p>
                        {show && isCorrect && (
                          <Check className="mt-1 h-4 w-4 text-cyan-400" />
                        )}
                        {show && isChosen && !isCorrect && (
                          <X className="mt-1 h-4 w-4 text-red-400" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Answer feedback */}
              <AnimatePresence>
                {quiz.revealed && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`mt-4 rounded-2xl p-3 text-sm font-medium ${
                      quiz.wasCorrect
                        ? "bg-cyan-500/10 border border-cyan-400/20 text-cyan-300"
                        : "bg-red-500/8 border border-red-400/20 text-red-300"
                    }`}
                  >
                    {quiz.wasCorrect
                      ? "✓ Correct! +12 XP awarded"
                      : `✗ It was "${quiz.answer?.latin}" (${quiz.answer?.name}). +3 XP for trying.`}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="mt-4 flex gap-2">
                <Button variant="outline" onClick={startQuiz} className="gap-2">
                  <RotateCcw className="h-3.5 w-3.5" />
                  New quiz
                </Button>
                <Button
                  onClick={nextQuiz}
                  disabled={!quiz.revealed}
                  className="gap-2 bg-gradient-to-r from-cyan-500/80 to-purple-500/80 border-0 text-white hover:from-cyan-500 hover:to-purple-500"
                >
                  Next letter →
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Culture tab */}
        {mode === "culture" && (
          <motion.div
            key="culture"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <div className="glass-panel p-6 space-y-4">
              <h2 className="font-semibold">Amazigh culture</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Tifinagh is used to write Amazigh (Berber) languages. In Morocco, Amazigh
                culture is a foundational part of identity — seen in music, textiles,
                architecture, and everyday language. AMUDUX will expand this section into
                an interactive story mode with missions, audio, and XP rewards.
              </p>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {[
                  { emoji: "🔤", title: "Symbols & Patterns", text: "Recognize recurring shapes and cultural motifs embedded in Tifinagh." },
                  { emoji: "🔊", title: "Pronunciation Drills", text: "Build sound intuition with short phonetic practice sessions." },
                  { emoji: "✍️", title: "Writing Practice", text: "Trace letter forms and internalize stroke sequences." },
                ].map((card) => (
                  <motion.div key={card.title} whileHover={{ y: -3 }} className="glass-panel p-5">
                    <p className="text-2xl mb-3">{card.emoji}</p>
                    <p className="font-semibold text-sm">{card.title}</p>
                    <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{card.text}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Converter tab */}
        {mode === "converter" && (
          <motion.div
            key="converter"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <div className="glass-panel p-6">
              <h2 className="font-semibold">Name → Tifinagh converter</h2>
              <p className="text-xs text-muted-foreground mt-1">
                Type a name for an approximate transliteration. 
              </p>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  <Input
                    placeholder="Type your name…"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 bg-white/[0.03] border-white/[0.08] text-base"
                  />
                  {name && (
                    <Button variant="outline" size="sm" onClick={() => setName("")} className="gap-1.5">
                      <X className="h-3 w-3" />Clear
                    </Button>
                  )}
                </div>
                <div className="glass-panel flex flex-col items-center justify-center p-6 rounded-2xl">
                  <p className="text-xs text-muted-foreground mb-2">Tifinagh result</p>
                  <motion.p
                    key={converter}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-5xl leading-snug text-center tracking-wider"
                  >
                    {converter || "…"}
                  </motion.p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default LearnTifinagh;
