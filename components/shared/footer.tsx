import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-background/50 py-12 mt-24">
      <div className="max-w-5xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2">
          <img src="/venom-logo.png" alt="Venom" className="w-6 h-6 object-contain" />
          <span className="font-display font-bold text-lg text-white">venom</span>
        </div>
        <p className="text-sm text-muted-foreground text-center md:text-left">
          &copy; {new Date().getFullYear()} Venom. All rights reserved.
        </p>
        <div className="flex items-center gap-6 text-sm text-muted-foreground font-medium">
          <Link href="/leaderboard" className="hover:text-white transition-colors">
            Leaderboard
          </Link>
          <Link href="/marketplace" className="hover:text-white transition-colors">
            Marketplace
          </Link>
        </div>
      </div>
    </footer>
  );
}
