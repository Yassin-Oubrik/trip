import { motion } from "framer-motion";
import { HelpCircle } from "lucide-react";

export default function FloatingSupportButton() {
  const handleOpen = () => {
    window.dispatchEvent(new CustomEvent("amudux:support:open"));
  };

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleOpen}
      title="Contact Support"
      className="fixed bottom-[104px] right-7 z-[9998] flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04] border border-white/[0.08] text-muted-foreground shadow-lg backdrop-blur-md transition-all hover:bg-white/[0.08] hover:text-cyan-400 hover:border-cyan-500/30 group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />
      <HelpCircle className="h-5 w-5 relative z-10" />
      
      {/* Subtle Glow */}
      <span className="absolute -inset-1 rounded-2xl bg-cyan-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 pointer-events-none" />
    </motion.button>
  );
}
