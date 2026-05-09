import { useMemo, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BadgeCheck, BookOpen, Gamepad2, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import { safeGet, safeSet } from "@/service/safeStorage";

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

/**
 * Safely load progress, ensuring every field has a valid default.
 */
const loadProgress = () => {
  const raw = safeGet(STORAGE_KEY, DEFAULT_PROGRESS);
  return {
    mastered: Array.isArray(raw?.mastered) ? raw.mastered : [],
    xp: typeof raw?.xp === "number" && Number.isFinite(raw.xp) ? raw.xp : 0,
    streak: typeof raw?.streak === "number" ? raw.streak : 0,
    achievements: Array.isArray(raw?.achievements) ? raw.achievements : [],
  };
};

/**
 * Build a quiz round with guaranteed valid answer and choices.
 */
const buildQuizRound = (prevScore = 0) => {
  if (!ALPHABET.length) return { index: 0, score: prevScore, choices: [], answer: null, revealed: false };
  const index = Math.floor(Math.random() * ALPHABET.length);
  const answer = ALPHABET[index];
  const distractors = ALPHABET.filter((a) => a.latin !== answer.latin)
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  const choices = [answer, ...distractors].sort(() => Math.random() - 0.5);
  return { index, score: prevScore, choices, answer, revealed: false };
};

function LearnTifinagh() {
  const [mode, setMode] = useState("learn"); // learn | quiz | culture | converter
  const [query, setQuery] = useState("");
  const [name, setName] = useState("");
  const [progress, setProgress] = useState(loadProgress);
  const [answering, setAnswering] = useState(false);
  const [quiz, setQuiz] = useState(() => buildQuizRound(0));

  const filtered = useMemo(() => {
    const q = (query || "").toLowerCase().trim();
    if (!q) return ALPHABET;
    return ALPHABET.filter(
      (item) =>
        item.latin.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.tifinagh.includes(q)
    );
  }, [query]);

  const safeXp = progress?.xp || 0;
  const level = Math.max(1, Math.floor(safeXp / 80) + 1);
  const nextLevelXp = level * 80;
  const safeMastered = Array.isArray(progress?.mastered) ? progress.mastered : [];

  const saveProgress = useCallback((next) => {
    setProgress(next);
    safeSet(STORAGE_KEY, next);
  }, []);

  const awardXp = useCallback(
    (amount) => {
      const next = {
        ...progress,
        mastered: safeMastered,
        xp: safeXp + (typeof amount === "number" ? amount : 0),
      };
      saveProgress(next);
    },
    [progress, safeXp, safeMastered, saveProgress]
  );

  const toggleMastered = useCallback(
    (latin) => {
      if (!latin) return;
      const exists = safeMastered.includes(latin);
      const next = {
        ...progress,
        mastered: exists
          ? safeMastered.filter((x) => x !== latin)
          : [latin, ...safeMastered],
        xp: safeXp + (exists ? 0 : 5),
      };
      saveProgress(next);
    },
    [progress, safeXp, safeMastered, saveProgress]
  );

  const resetProgress = useCallback(() => {
    saveProgress(DEFAULT_PROGRESS);
    setQuiz(buildQuizRound(0));
  }, [saveProgress]);

  const speak = (text) => {
    if (!("speechSynthesis" in window)) return;
    try {
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.9;
      utter.pitch = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech errors
    }
  };

  const converter = useMemo(() => {
    const map = new Map(
      ALPHABET.map((a) => [a.latin.toLowerCase(), a.tifinagh])
    );
    return (name || "")
      .split("")
      .map((ch) => map.get(ch.toLowerCase()) || ch)
      .join("");
  }, [name]);

  const startQuiz = () => {
    setQuiz(buildQuizRound(0));
    setMode("quiz");
  };

  const answerQuiz = (latin) => {
    if (quiz.revealed || answering) return;
    setAnswering(true);
    const correct = latin === quiz.answer?.latin;
    const updatedScore = (quiz.score || 0) + (correct ? 1 : 0);
    setQuiz((prev) => ({ ...prev, score: updatedScore, revealed: true }));
    awardXp(correct ? 12 : 3);
    setTimeout(() => setAnswering(false), 800);
  };

  const nextQuiz = () => {
    setQuiz((prev) => buildQuizRound(prev.score || 0));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 md:px-8">
      <div className="glass-panel cinematic-gradient rounded-3xl p-6">
        <h1 className="text-3xl font-semibold">Learn Tifinagh</h1>
        <p className="mt-2 text-muted-foreground">
          A premium gamified learning space. Level up with XP, quizzes, audio,
          and cultural storytelling.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="glass-panel p-4">
            <p className="text-xs text-muted-foreground">Level</p>
            <p className="mt-1 text-2xl font-semibold">{level}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-primary/40 transition-all duration-300"
                style={{
                  width: `${Math.min(100, (safeXp / nextLevelXp) * 100)}%`,
                }}
              />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{safeXp} XP</p>
          </div>
          <div className="glass-panel p-4">
            <p className="text-xs text-muted-foreground">Mastered</p>
            <p className="mt-1 text-2xl font-semibold">
              {safeMastered.length}/{ALPHABET.length}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Tap letters to mark as mastered.
            </p>
          </div>
          <div className="glass-panel p-4">
            <p className="text-xs text-muted-foreground">Quick start</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setMode("learn")}>
                <BookOpen className="mr-2 h-4 w-4" />
                Learn
              </Button>
              <Button variant="outline" onClick={startQuiz}>
                <Gamepad2 className="mr-2 h-4 w-4" />
                Quiz
              </Button>
              <Button variant="outline" onClick={() => setMode("converter")}>
                <Sparkles className="mr-2 h-4 w-4" />
                Convert
              </Button>
              <Button variant="outline" onClick={resetProgress}>
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-panel flex flex-wrap gap-2 p-2">
        {[
          { key: "learn", label: "Alphabet Explorer" },
          { key: "quiz", label: "Quiz Mode" },
          { key: "culture", label: "Amazigh Culture" },
          { key: "converter", label: "Name Converter" },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setMode(tab.key)}
            className={`rounded-2xl px-4 py-2 text-sm transition ${
              mode === tab.key
                ? "bg-primary/10 ring-1 ring-ring/60"
                : "text-muted-foreground hover:bg-white/10"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "learn" && (
        <div className="glass-panel p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Alphabet explorer</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Tap letters to master them. Use audio for pronunciation.
              </p>
            </div>
            <div className="w-full md:max-w-sm">
              <Input
                placeholder="Search letters..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((item) => {
              const mastered = safeMastered.includes(item.latin);
              return (
                <motion.div
                  key={item.latin}
                  whileHover={{ y: -3 }}
                  className="glass-panel p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-3xl">{item.tifinagh}</p>
                      <p className="mt-2 text-sm font-semibold">
                        {item.latin}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.name} • {item.sound}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speak(item.latin)}
                      className="rounded-xl border border-white/10 bg-white/5 p-2 transition hover:bg-white/10"
                      aria-label="Play pronunciation"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex gap-2">
                    <Button
                      variant={mastered ? "default" : "outline"}
                      size="sm"
                      onClick={() => toggleMastered(item.latin)}
                      className="flex-1"
                    >
                      <BadgeCheck className="mr-2 h-4 w-4" />
                      {mastered ? "Mastered" : "Mark"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => awardXp(2)}
                    >
                      +2 XP
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {mode === "quiz" && (
        <div className="glass-panel p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold">Quiz mode</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Match the Tifinagh letter to the Latin character.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm">
              Score: {quiz.score || 0}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="glass-panel flex items-center justify-center p-10 text-6xl">
              {quiz.answer?.tifinagh || "ⵣ"}
            </div>
            <div className="md:col-span-2">
              <div className="grid grid-cols-2 gap-3">
                {(quiz.choices.length ? quiz.choices : ALPHABET.slice(0, 4)).map(
                  (choice) => {
                    const isCorrect = quiz.answer?.latin === choice.latin;
                    const show = quiz.revealed;
                    return (
                      <button
                        key={choice.latin}
                        type="button"
                        disabled={quiz.revealed || answering}
                        onClick={() => answerQuiz(choice.latin)}
                        className={`glass-panel rounded-2xl p-4 text-left transition hover:bg-white/10 disabled:opacity-60 ${
                          show && isCorrect ? "ring-2 ring-ring" : ""
                        }`}
                      >
                        <p className="text-lg font-semibold">{choice.latin}</p>
                        <p className="text-xs text-muted-foreground">
                          {choice.name}
                        </p>
                      </button>
                    );
                  }
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" onClick={startQuiz}>
                  New quiz
                </Button>
                <Button onClick={nextQuiz} disabled={!quiz.revealed}>
                  Next
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {mode === "culture" && (
        <div className="glass-panel p-6">
          <h2 className="text-lg font-semibold">
            Amazigh culture (starter story)
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Tifinagh is used to write Amazigh (Berber) languages. In Morocco,
            Amazigh culture is a foundational part of identity — seen in music,
            textiles, architecture, and everyday language. AMUDUX will evolve
            this section into an interactive story mode with missions, audio,
            and rewards.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                title: "Symbols",
                text: "Recognize recurring shapes and patterns.",
              },
              {
                title: "Pronunciation",
                text: "Build sound intuition with short drills.",
              },
              {
                title: "Writing practice",
                text: "Trace letters and memorize strokes.",
              },
            ].map((card) => (
              <div key={card.title} className="glass-panel p-5">
                <p className="font-semibold">{card.title}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {card.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {mode === "converter" && (
        <div className="glass-panel p-6">
          <h2 className="text-lg font-semibold">Name → Tifinagh converter</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Type a name and see an approximate conversion (for fun). This can be
            upgraded to a full transliteration engine.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-3">
              <Input
                placeholder="Type your name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Button variant="outline" onClick={() => setName("")}>
                Clear
              </Button>
            </div>
            <div className="glass-panel p-4">
              <p className="text-xs text-muted-foreground">Result</p>
              <p className="mt-2 text-4xl">{converter || "…"}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LearnTifinagh;
