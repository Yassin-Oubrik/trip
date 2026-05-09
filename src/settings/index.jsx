import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { safeRemove } from "@/service/safeStorage";

function Settings() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 md:px-8">
      <div className="glass-panel cinematic-gradient rounded-3xl p-6">
        <h1 className="text-3xl font-semibold">Settings</h1>
        <p className="mt-2 text-muted-foreground">
          Premium app settings (local-first). Safe defaults — no backend required.
        </p>
      </div>

      <div className="glass-panel space-y-4 p-6">
        <h2 className="text-lg font-semibold">Local data</h2>
        <p className="text-sm text-muted-foreground">
          Clear local cached content if you want to reset the experience.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => {
              safeRemove("morocco_ai_trips");
              toast("Trips cleared");
            }}
          >
            Clear trips
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              safeRemove("morocco_ai_favorites");
              toast("Favorites cleared");
            }}
          >
            Clear favorites
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              safeRemove("amudux_tifinagh_progress_v1");
              toast("Tifinagh progress cleared");
            }}
          >
            Reset Learn Tifinagh
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              safeRemove("amudux_chat_history_v1");
              toast("Chat history cleared");
            }}
          >
            Clear chat history
          </Button>
          <Button
            variant="outline"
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
