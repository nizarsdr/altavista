"use client";

import { useEffect, useState } from "react";

/**
 * Minimal consent banner, bottom-left. Accept and Decline have equal weight
 * (no dark patterns). The choice is stored locally and exposed as
 * window.__avConsent for any future measurement script to respect.
 */
export function CookieBanner({ labels }: { labels: { text: string; accept: string; decline: string; more: string } }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      const v = localStorage.getItem("av-consent");
      (window as Window & { __avConsent?: string | null }).__avConsent = v;
      if (!v) {
        const t = window.setTimeout(() => setShow(true), 2200);
        return () => window.clearTimeout(t);
      }
    } catch {}
  }, []);
  const choose = (v: "granted" | "denied") => {
    try {
      localStorage.setItem("av-consent", v);
    } catch {}
    (window as Window & { __avConsent?: string | null }).__avConsent = v;
    setShow(false);
  };
  if (!show) return null;
  return (
    <div role="region" aria-label="Cookies" className="av-card fixed bottom-4 left-4 right-4 z-[120] max-w-[400px] border border-navy bg-stone p-5 sm:right-auto">
      <p className="t-small">{labels.text}</p>
      <div className="mt-5 flex items-center gap-3">
        <button type="button" onClick={() => choose("granted")} className="btn h-10 flex-1 justify-center px-4">{labels.accept}</button>
        <button type="button" onClick={() => choose("denied")} className="btn h-10 flex-1 justify-center px-4">{labels.decline}</button>
      </div>
      <a href="#cookies" className="t-label mute u-wipe mt-4 inline-block">{labels.more}</a>
    </div>
  );
}
