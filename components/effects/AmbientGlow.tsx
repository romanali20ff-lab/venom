import { motion } from "framer-motion";

/**
 * Cinematic ambient light layer for public profiles — a soft spotlight glow
 * behind the avatar plus a darkened vignette at the edges, similar to a
 * moody photo backdrop. Always rendered underneath the profile content and
 * above the background image/gradient.
 */
export function AmbientGlow({ accent }: { accent: string }) {
  return (
    <div className="fixed inset-0 pointer-events-none z-[2] overflow-hidden" aria-hidden="true">
      {/* Soft downward light shaft, like moonlight breaking through */}
      <motion.div
        className="absolute -top-[10%] left-1/2 -translate-x-1/2 w-[70vw] max-w-[900px] h-[85vh]"
        style={{
          background: `radial-gradient(ellipse 50% 60% at 50% 0%, ${accent}33, transparent 70%)`,
        }}
        initial={{ opacity: 0.4 }}
        animate={{ opacity: [0.35, 0.55, 0.35] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Tight bright core behind the avatar area */}
      <motion.div
        className="absolute top-[6%] left-1/2 -translate-x-1/2 w-[420px] h-[420px] rounded-full blur-[90px]"
        style={{ background: `${accent}4d` }}
        animate={{ scale: [1, 1.08, 1], opacity: [0.5, 0.75, 0.5] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Vignette — darkens edges so the glow reads as a spotlight */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 70% at 50% 35%, transparent 40%, rgba(0,0,0,0.55) 85%, rgba(0,0,0,0.85) 100%)",
        }}
      />

      {/* Subtle grain/mist drifting across the bottom for depth */}
      <div
        className="absolute inset-x-0 bottom-0 h-[45%]"
        style={{
          background: "linear-gradient(to top, rgba(0,0,0,0.5), transparent)",
        }}
      />
    </div>
  );
}
