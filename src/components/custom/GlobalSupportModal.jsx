import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, MessageCircle, HelpCircle, AlertCircle, X, Send, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import emailjs from "@emailjs/browser";

export default function GlobalSupportModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("contact");

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    const handleClose = () => setIsOpen(false);

    window.addEventListener("amudux:support:open", handleOpen);
    window.addEventListener("amudux:support:close", handleClose);

    return () => {
      window.removeEventListener("amudux:support:open", handleOpen);
      window.removeEventListener("amudux:support:close", handleClose);
    };
  }, []);

  const [isSending, setIsSending] = useState(false);
  const [emailData, setEmailData] = useState({ email: "", message: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!emailData.email || !emailData.message) return;

    setIsSending(true);
    try {
      // Send email using EmailJS to yassinoubrik2020@gmail.com
      // The user must configure these in their .env
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID || "service_placeholder",
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "template_placeholder",
        {
          to_email: "yassinoubrik2020@gmail.com",
          from_email: emailData.email,
          message: emailData.message,
          category: "General Support",
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "public_key_placeholder"
      );

      toast.success("Support request sent successfully!");
      setEmailData({ email: "", message: "" });
      setTimeout(() => setIsOpen(false), 1000);
    } catch (error) {
      console.error("EmailJS Error:", error);
      toast.error(
        import.meta.env.VITE_EMAILJS_SERVICE_ID 
          ? "Failed to send email. Please try again."
          : "EmailJS is not configured. Please add your credentials to .env."
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleAIHelp = () => {
    setIsOpen(false);
    window.dispatchEvent(new CustomEvent("amudux:assistant:open"));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-1/2 top-[35%] z-50 w-[90%] max-w-lg -translate-x-1/2 -translate-y-1/3 overflow-hidden rounded-3xl border border-white/10 bg-background/90 p-0 shadow-2xl backdrop-blur-2xl max-h-[80vh] flex flex-col"
          >
            {/* Header */}
            <div className="relative border-b border-white/10 bg-white/[0.02] p-6">
              <button
                onClick={() => setIsOpen(false)}
                className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground transition hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
              <h2 className="text-2xl font-bold tracking-tight">AMUDUX Support</h2>
              <p className="text-sm text-muted-foreground mt-1">
                How can we help make your Morocco trip perfect?
              </p>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1 hide-scrollbar">
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setActiveTab("contact")}
                  className={`flex-1 rounded-xl py-2 text-sm font-medium transition ${
                    activeTab === "contact" ? "bg-white/10 text-foreground" : "text-muted-foreground hover:bg-white/5"
                  }`}
                >
                  Contact
                </button>
                <button
                  onClick={() => setActiveTab("faq")}
                  className={`flex-1 rounded-xl py-2 text-sm font-medium transition ${
                    activeTab === "faq" ? "bg-white/10 text-foreground" : "text-muted-foreground hover:bg-white/5"
                  }`}
                >
                  FAQ
                </button>
                <button
                  onClick={() => setActiveTab("report")}
                  className={`flex-1 rounded-xl py-2 text-sm font-medium transition ${
                    activeTab === "report" ? "bg-white/10 text-foreground" : "text-muted-foreground hover:bg-white/5"
                  }`}
                >
                  Report Issue
                </button>
              </div>

              {activeTab === "contact" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <button 
                      type="button"
                      className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition-all duration-300 hover:bg-cyan-500/10 hover:border-cyan-500/30 group"
                    >
                      <Mail className="h-6 w-6 text-cyan-400 group-hover:scale-110 transition-transform duration-300" />
                      <span className="text-xs font-medium group-hover:text-cyan-400 transition-colors">Email Us</span>
                    </button>
                    <a 
                      href="https://wa.me/212000000000" // Replace with actual number e.g. 212600000000
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition-all duration-300 hover:bg-green-500/10 hover:border-green-500/30 group"
                    >
                      <MessageCircle className="h-6 w-6 text-green-400 group-hover:scale-110 transition-transform duration-300" />
                      <span className="text-xs font-medium group-hover:text-green-400 transition-colors">WhatsApp</span>
                    </a>
                  </div>
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <Input 
                      type="email"
                      placeholder="Your email address" 
                      required 
                      value={emailData.email}
                      onChange={(e) => setEmailData(prev => ({ ...prev, email: e.target.value }))}
                      disabled={isSending}
                      className="bg-white/5 border-white/10 focus-visible:ring-cyan-500/50" 
                    />
                    <textarea 
                      placeholder="How can we help?" 
                      required
                      value={emailData.message}
                      onChange={(e) => setEmailData(prev => ({ ...prev, message: e.target.value }))}
                      disabled={isSending}
                      className="w-full rounded-xl bg-white/5 border border-white/10 p-3 text-sm text-foreground focus:border-cyan-500/50 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 min-h-[100px] disabled:opacity-50"
                    />
                    <Button 
                      type="submit" 
                      disabled={isSending}
                      className="w-full bg-cyan-600 hover:bg-cyan-500 text-white relative overflow-hidden group transition-all"
                    >
                      <span className={`flex items-center justify-center transition-all ${isSending ? "opacity-0" : "opacity-100"}`}>
                        <Send className="mr-2 h-4 w-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> 
                        Send Message
                      </span>
                      {isSending && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="h-5 w-5 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                        </div>
                      )}
                    </Button>
                  </form>
                </motion.div>
              )}

              {activeTab === "faq" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                  {[
                    "How accurate is the AI itinerary?",
                    "Can I edit my trip plan later?",
                    "Are the budget estimates accurate?",
                  ].map((q, i) => (
                    <div key={i} className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                      <h4 className="text-sm font-semibold mb-1 flex items-center gap-2">
                        <HelpCircle className="h-4 w-4 text-cyan-400" /> {q}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        Our AI generates highly reliable suggestions based on premium curated data. You can always edit or customize your trip later.
                      </p>
                    </div>
                  ))}
                </motion.div>
              )}

              {activeTab === "report" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4 text-center py-4">
                  <AlertCircle className="h-12 w-12 text-amber-400 mx-auto opacity-80 mb-2" />
                  <p className="text-sm text-muted-foreground mb-4">
                    Found a bug or an inaccurate travel recommendation? Let us know so we can improve AMUDUX.
                  </p>
                  <Button variant="outline" className="w-full">Report a Bug</Button>
                </motion.div>
              )}
            </div>
            
            {/* AI Assistant Promo */}
            <div className="bg-cyan-500/10 border-t border-cyan-500/20 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5 text-cyan-400" />
                <div className="text-left">
                  <p className="text-sm font-semibold">Need instant answers?</p>
                  <p className="text-xs text-muted-foreground">Ask the AI travel concierge</p>
                </div>
              </div>
              <Button size="sm" onClick={handleAIHelp} className="bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30">
                Ask AI
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
