import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

// Register the caching service worker immediately so it can start storing
// the files the loading splash preloads; later visits then open instantly
// from cache. Production only — dev servers must always serve fresh modules.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {
    // Unsupported or blocked: the site works fine without caching.
  });
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
