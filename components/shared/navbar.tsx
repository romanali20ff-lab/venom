import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { LogIn, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

export function Navbar() {
  const { user, loading } = useAuth();
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 flex items-center justify-center pt-6 px-4 transition-all duration-300",
        scrolled ? "pt-4" : "pt-6"
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between w-full max-w-5xl px-6 py-3 transition-all duration-300 rounded-full border border-white/5 backdrop-blur-md",
          scrolled ? "bg-background/80 shadow-lg" : "bg-background/40"
        )}
      >
        <Link href="/" className="flex items-center gap-2 group">
          <img
            src="/venom-logo.png"
            alt="Venom"
            className="w-8 h-8 object-contain group-hover:scale-110 transition-transform drop-shadow-[0_0_6px_rgba(200,80,255,0.7)]"
          />
          <span className="font-display font-bold text-xl tracking-tight text-white hidden sm:block">
            venom
          </span>
        </Link>

        <div className="flex items-center gap-6 text-xs font-semibold tracking-wider text-muted-foreground">
          <Link
            href="/leaderboard"
            className={cn(
              "hover:text-primary transition-colors",
              location === "/leaderboard" && "text-primary"
            )}
          >
            LEADERBOARD
          </Link>
          <Link
            href="/marketplace"
            className={cn(
              "hover:text-primary transition-colors",
              location === "/marketplace" && "text-primary"
            )}
          >
            MARKETPLACE
          </Link>
          {user && (
            <Link
              href="/dashboard"
              className={cn(
                "hover:text-primary transition-colors",
                location === "/dashboard" && "text-primary"
              )}
            >
              DASHBOARD
            </Link>
          )}
        </div>

        <div>
          {!loading && !user ? (
            <Link
              href="/login"
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" />
              LOGIN
            </Link>
          ) : !loading && user ? (
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-full bg-primary hover:bg-primary/90 text-primary-foreground transition-colors"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              DASHBOARD
            </Link>
          ) : (
            <div className="w-24 h-8 rounded-full bg-white/5 animate-pulse" />
          )}
        </div>
      </div>
    </nav>
  );
}
