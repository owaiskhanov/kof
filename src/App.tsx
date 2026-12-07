import { useCallback, useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Boxes } from "./components/Boxes";
import { SplashScreen } from "./components/SplashScreen";
import { BlogIndexPage, BlogPostPage } from "./components/Blog";
import { Delivery } from "./components/Delivery";
import { Features } from "./components/Features";
import { FAQ } from "./components/FAQ";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Nav } from "./components/Nav";
import { Story } from "./components/Story";
import { Ticker } from "./components/Ticker";
import { Visit } from "./components/Visit";

interface AppProps {
  path?: string;
}

const SPLASH_SHOWN_DATE_KEY = "king-of-fruits:splash-shown-date";
const SPLASH_SESSION_DATE_KEY = `${SPLASH_SHOWN_DATE_KEY}:session`;

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shouldShowDailySplash() {
  const today = localDateKey(new Date());

  try {
    if (window.localStorage.getItem(SPLASH_SHOWN_DATE_KEY) === today) return false;
    window.localStorage.setItem(SPLASH_SHOWN_DATE_KEY, today);
    return true;
  } catch {
    // Fall back to this browser tab's session if persistent storage is unavailable.
    try {
      if (window.sessionStorage.getItem(SPLASH_SESSION_DATE_KEY) === today) return false;
      window.sessionStorage.setItem(SPLASH_SESSION_DATE_KEY, today);
      return true;
    } catch {
      return false;
    }
  }
}

export default function App({ path }: AppProps = {}) {
  const pathname = (path ?? (typeof window === "undefined" ? "/" : window.location.pathname)).replace(/\/+$/, "") || "/";
  const isHome = pathname === "/";
  const isBlogIndex = pathname === "/blog";
  const [showSplash, setShowSplash] = useState(false);

  useEffect(() => {
    if (shouldShowDailySplash()) setShowSplash(true);
  }, []);

  const completeSplash = useCallback(() => setShowSplash(false), []);
  const postSlug = pathname.startsWith("/blog/") ? pathname.slice("/blog/".length) : "";

  return (
    <div className="relative min-h-screen overflow-x-clip bg-cream-100 text-ink-900">
      <AnimatePresence>
        {showSplash && <SplashScreen key="king-of-fruits-intro" onComplete={completeSplash} />}
      </AnimatePresence>
      <Nav />
      <main>
        {isHome ? (
          <>
            <Hero />
            <Ticker />
            <Features />
            <Story />
            <Boxes />
            <Delivery />
            <FAQ />
            <Visit />
          </>
        ) : isBlogIndex ? (
          <BlogIndexPage />
        ) : (
          <BlogPostPage slug={postSlug} />
        )}
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
