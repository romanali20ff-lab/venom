import { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Renders a display name/username with an optional animated style
// (profile.username_style — see profile-tab.tsx for the picker).
export function UsernameStyled({
  name,
  style,
  className,
}: {
  name: string;
  style?: string | null;
  className?: string;
}) {
  if (!style || style === "none") return <>{name}</>;

  if (style === "rainbow") {
    return <span className={`animate-venom-rainbow ${className || ""}`}>{name}</span>;
  }

  if (style === "gradient") {
    return (
      <span
        className={`bg-gradient-to-r from-primary via-pink-400 to-primary bg-clip-text text-transparent ${className || ""}`}
      >
        {name}
      </span>
    );
  }

  if (style === "glow") {
    return <span className={`animate-venom-glow ${className || ""}`}>{name}</span>;
  }

  if (style === "wave") {
    return (
      <span className={`inline-flex ${className || ""}`}>
        {name.split("").map((ch, i) => (
          <motion.span
            key={i}
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.06, ease: "easeInOut" }}
          >
            {ch === " " ? "\u00A0" : ch}
          </motion.span>
        ))}
      </span>
    );
  }

  if (style === "typewriter") {
    return <TypewriterName name={name} className={className} />;
  }

  return <>{name}</>;
}

function TypewriterName({ name, className }: { name: string; className?: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    const id = setInterval(() => {
      setCount((prev) => {
        if (prev >= name.length) return prev;
        return prev + 1;
      });
    }, 90);
    return () => clearInterval(id);
  }, [name]);

  return (
    <span className={className}>
      {name.slice(0, count)}
      <span className="inline-block w-[2px] h-[1em] bg-current ml-0.5 animate-pulse align-middle" />
    </span>
  );
}
