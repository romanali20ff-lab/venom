import { useEffect, useState } from "react";
import { Layout } from "@/components/shared/layout";
import { signInWithGoogle, signInWithGithub, useAuth } from "@/lib/auth";
import { useLocation, useSearch } from "wouter";
import { motion } from "framer-motion";
import { FaGoogle, FaGithub } from "react-icons/fa";

export default function Login() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const search = useSearch();

  const [urlError, setUrlError] = useState<string | null>(null);
  const [pendingProvider, setPendingProvider] = useState<"google" | "github" | null>(null);

  useEffect(() => {
    const errorParam = new URLSearchParams(search).get("error");
    if (errorParam) {
      setUrlError(errorParam);
    }
  }, [search]);

  useEffect(() => {
    if (!loading && user) {
      setLocation("/dashboard");
    }
  }, [user, loading, setLocation]);

  const handleGoogleLogin = async () => {
    setUrlError(null);
    setPendingProvider("google");
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error("Login failed", error);
      setUrlError("Something went wrong signing in with Google. Please try again.");
      setPendingProvider(null);
    }
  };

  const handleGithubLogin = async () => {
    setUrlError(null);
    setPendingProvider("github");
    try {
      await signInWithGithub();
    } catch (error) {
      console.error("Login failed", error);
      setUrlError("Something went wrong signing in with GitHub. Please try again.");
      setPendingProvider(null);
    }
  };

  return (
    <Layout>
      <div className="flex-grow flex items-center justify-center px-4 py-12">
        <motion.div 
          className="max-w-md w-full bg-card border border-card-border p-8 md:p-12 rounded-3xl shadow-2xl text-center relative overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
          
          <div className="mx-auto mb-6 flex items-center justify-center">
            <img src="/venom-logo.png" alt="Venom" className="w-16 h-16 object-contain drop-shadow-[0_0_12px_rgba(200,80,255,0.8)]" />
          </div>
          
          <h1 className="text-3xl font-display font-bold text-white mb-2">Welcome to Venom</h1>
          <p className="text-muted-foreground mb-8">Sign in to claim your page and customize your profile.</p>

          {urlError && (
            <div className="mb-6 p-3 bg-red-500/10 border border-red-500/50 rounded-xl text-red-500 text-sm font-medium">
              {urlError}
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              onClick={handleGoogleLogin}
              disabled={pendingProvider !== null}
              className="w-full bg-white hover:bg-white/90 text-[#1f1f1f] font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-black/10 border border-white/10 disabled:opacity-70 disabled:hover:scale-100"
            >
              <FaGoogle className="w-5 h-5 text-[#4285F4]" />
              {pendingProvider === "google" ? "Redirecting..." : "Continue with Google"}
            </button>
            <button
              onClick={handleGithubLogin}
              disabled={pendingProvider !== null}
              className="w-full bg-[#181717] hover:bg-[#0f0f0f] text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-black/20 border border-white/10 disabled:opacity-70 disabled:hover:scale-100"
            >
              <FaGithub className="w-5 h-5" />
              {pendingProvider === "github" ? "Redirecting..." : "Continue with GitHub"}
            </button>
          </div>

          <p className="mt-8 text-xs text-muted-foreground">
            By logging in, you agree to our Terms of Service and Privacy Policy.
          </p>
        </motion.div>
      </div>
    </Layout>
  );
}
