import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { supabase } from "@/lib/supabase";

export default function AuthCallback() {
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState("Verifying your account...");

  useEffect(() => {
    const handleAuthCallback = async () => {
      const params = new URLSearchParams(window.location.search);
      const hashParams = new URLSearchParams(window.location.hash.slice(1));

      const code = params.get("code");
      const error = params.get("error");
      const errorDescription = params.get("error_description");

      // Surface provider-level errors (e.g. user denied Google/GitHub OAuth)
      if (error) {
        console.error("Auth error:", error, errorDescription);
        setLocation("/login?error=" + encodeURIComponent(errorDescription || error));
        return;
      }

      // PKCE code exchange — required for Google/GitHub OAuth
      if (code) {
        setStatus("Exchanging credentials...");
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          console.error("Code exchange error:", exchangeError);
          setLocation("/login?error=" + encodeURIComponent(exchangeError.message));
          return;
        }
      }

      // Legacy implicit flow (hash-based tokens)
      const accessToken = hashParams.get("access_token");
      if (accessToken) {
        // Supabase client picks this up automatically; just wait for session
        await new Promise((r) => setTimeout(r, 500));
      }

      setStatus("Loading your profile...");
      const { data: { session } } = await supabase.auth.getSession();

      if (session) {
        setLocation("/dashboard");
      } else {
        setLocation("/login");
      }
    };

    handleAuthCallback();
  }, [setLocation]);

  return (
    <div className="min-h-screen bg-[#0e0a07] flex flex-col items-center justify-center text-white gap-4">
      <div className="w-14 h-14 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      <h2 className="text-xl font-display font-bold">{status}</h2>
      <p className="text-muted-foreground text-sm">This only takes a second.</p>
    </div>
  );
}
