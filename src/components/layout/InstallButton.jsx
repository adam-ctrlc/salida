"use client";

import { useEffect, useState } from "react";

/** Adds the site to the home screen. Shows only in browsers that offer to install it. */
export default function InstallButton({ className }) {
  const [prompt, setPrompt] = useState(null);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setPrompt(e);
    };
    const onInstalled = () => setPrompt(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!prompt) return null;
  return (
    <button
      type="button"
      onClick={() => {
        // The browser lets each offer be used once
        prompt.prompt();
        setPrompt(null);
      }}
      className={className}
    >
      Install App
    </button>
  );
}
