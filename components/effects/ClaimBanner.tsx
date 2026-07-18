import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

/**
 * Floating growth-loop promo shown on public profile pages, pointing
 * visitors back to Venom to claim their own page. Dismissible per-session.
 */
export function ClaimBanner() {
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem("venom_claim_banner_dismissed") === "1";
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem("venom_claim_banner_dismissed", "1");
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      <motion.a
        href="/"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="fixed left-1/2 -translate-x-1/2 bottom-[92px] md:bottom-6 z-50 flex items-center gap-3 bg-black/70 backdrop-blur-xl border border-white/10 rounded-2xl pl-3 pr-2 py-2.5 shadow-2xl hover:border-primary/40 transition-colors group max-w-[92vw]"
      >
        <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center shrink-0">
          <img src="/venom-logo.png" alt="" className="w-5 h-5 object-contain" />
        </div>
        <div className="min-w-0">
          <p className="text-white text-xs font-bold leading-tight truncate">venom.gg/you</p>
          <p className="text-white/60 text-[11px] leading-tight truncate">Claim your free Venom profile now!</p>
        </div>
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleDismiss();
          }}
          aria-label="Dismiss"
          className="ml-1 w-6 h-6 rounded-full flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-colors shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </motion.a>
    </AnimatePresence>
  );
}
