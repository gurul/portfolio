"use client";
import { useEffect } from "react";
import { PREFIX, dropReplays, dropStaleTour, transport } from "./transport";

type Widget = { init(config: object): void; ask(question: string): void };
declare global {
  interface Window {
    Handyman?: Widget;
  }
}

// One widget per tab. It lives on <body>, outside React, so a tour carries on
// through client-side navigation.
let widget: Promise<Widget> | null = null;

function load() {
  widget ??= new Promise<Widget>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/apps/handyman/handyman.js";
    script.onload = () => {
      const h = window.Handyman!;
      dropStaleTour();
      dropReplays();
      h.init({
        endpoint: "",
        transport,
        // nothing looks at the picture here, so none is taken
        captureScreenshot: async () => "data:,",
        tts: false,
        stt: false,
        storagePrefix: PREFIX,
      });
      muteMic();
      resolve(h);
    };
    script.onerror = () => {
      widget = null;
      script.remove();
      reject(new Error("handyman did not load"));
    };
    document.head.append(script);
  });
  return widget;
}

/** Voice needs the project's server, so its button says so instead of doing nothing. */
function muteMic() {
  const mic = document.querySelector('[data-handyman="fab"]')?.shadowRoot?.querySelector<HTMLButtonElement>('[aria-label="Ask by voice"]');
  if (!mic) return;
  mic.disabled = true;
  mic.title = "voice is off on this site";
  mic.setAttribute("aria-label", mic.title);
  mic.style.cssText = "opacity:.35;cursor:default";
}

/** Ask the real Handyman a question about the page the visitor is on. */
export async function ask(question: string) {
  document.documentElement.dataset.guided = ""; // the tour may point at the menu, so keep it in view
  (await load()).ask(question);
}

/** Loads the widget once the page is quiet, and puts its launcher in the corner. */
export default function Guide() {
  useEffect(() => {
    const start = () => void load().catch(() => {});
    if (!("requestIdleCallback" in window)) {
      const t = setTimeout(start, 1200);
      return () => clearTimeout(t);
    }
    const id = requestIdleCallback(start, { timeout: 4000 });
    return () => cancelIdleCallback(id);
  }, []);
  return null;
}
