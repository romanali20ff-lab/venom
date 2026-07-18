import { ReactNode } from "react";
import { Navbar } from "./navbar";
import { Footer } from "./footer";
import { motion } from "framer-motion";

export function Layout({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`min-h-[100dvh] flex flex-col bg-background relative overflow-hidden text-foreground ${className ?? ""}`}>

      {/* Ambient background decoration */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      
      <Navbar />
      
      <motion.main 
        className="flex-grow flex flex-col pt-32"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        {children}
      </motion.main>
      
      <Footer />
    </div>
  );
}
