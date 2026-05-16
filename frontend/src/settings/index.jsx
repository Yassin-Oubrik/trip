import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { safeRemove } from "@/services/safeStorage";
import { useLanguage } from "@/components/providers/language-provider";
import { Globe } from "lucide-react";
import { motion } from "framer-motion";

function Settings() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 md:px-8">
      <div className="glass-panel cinematic-gradient rounded-3xl p-6">
        <h1 className="text-3xl font-semibold">{t("settings.title")}</h1>
        <p className="mt-2 text-muted-foreground">
          {t("settings.desc")}
        </p>
      </div>

      <div className="glass-panel space-y-4 p-6">
        <div className="flex items-center gap-2 mb-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-400/20">
            <Globe className="h-4 w-4 text-cyan-400" />
          </div>
          <h2 className="text-lg font-semibold">{t("settings.language")}</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          {t("settings.language.desc")}
        </p>
        <div className="flex flex-wrap gap-3 mt-3">
          {[
            { code: "en", label: "English" },
            { code: "fr", label: "Français" },
          ].map((lang) => (
            <motion.button
              key={lang.code}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                setLanguage(lang.code);
                toast(`Language set to ${lang.label}`);
              }}
              className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 border ${
                language === lang.code
                  ? "border-cyan-400/50 bg-cyan-500/10 text-cyan-300 shadow-lg shadow-cyan-500/10"
                  : "border-white/[0.08] bg-white/[0.02] text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
              }`}
            >
              {lang.label}
            </motion.button>
          ))}
        </div>
      </div>

      <div className="glass-panel space-y-4 p-6">
        <h2 className="text-lg font-semibold">{t("settings.localData")}</h2>
        <p className="text-sm text-muted-foreground">
          {t("settings.localData.desc")}
        </p>
        <div className="flex flex-wrap gap-2 mt-3">
          <Button
            variant="outline"
            className="rounded-full border-white/[0.1] hover:bg-white/[0.08]"
            onClick={() => {
              safeRemove("morocco_ai_trips");
              toast("Trips cleared");
            }}
          >
            Clear trips
          </Button>
          <Button
            variant="outline"
            className="rounded-full border-white/[0.1] hover:bg-white/[0.08]"
            onClick={() => {
              safeRemove("morocco_ai_favorites");
              toast("Favorites cleared");
            }}
          >
            Clear favorites
          </Button>
          <Button
            variant="outline"
            className="rounded-full border-white/[0.1] hover:bg-white/[0.08]"
            onClick={() => {
              safeRemove("amudux_tifinagh_progress_v1");
              toast("Tifinagh progress cleared");
            }}
          >
            Reset Learn Tifinagh
          </Button>
          <Button
            variant="outline"
            className="rounded-full border-white/[0.1] hover:bg-white/[0.08]"
            onClick={() => {
              safeRemove("amudux_chat_history_v1");
              toast("Chat history cleared");
            }}
          >
            Clear chat history
          </Button>
          <Button
            variant="outline"
            className="rounded-full border-white/[0.1] hover:bg-white/[0.08]"
            onClick={() => {
              safeRemove("amudux_weather_cache_v1");
              toast("Weather cache cleared");
            }}
          >
            Clear weather cache
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Settings;
