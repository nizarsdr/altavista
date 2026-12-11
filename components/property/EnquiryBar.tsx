"use client";

import { useEffect, useState } from "react";

/** Fixed enquiry tab referencing the property number; shown between hero and enquiry form. */
export function EnquiryBar({ reference, label }: { reference: string; label: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => {
      const form = document.getElementById("enquire");
      const past = window.scrollY > window.innerHeight * 0.8;
      const atForm = form ? form.getBoundingClientRect().top < window.innerHeight * 0.9 : false;
      setShow(past && !atForm);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <a
      href="#enquire"
      className="fixed bottom-5 right-[var(--margin)] z-[70] flex items-center gap-4 border border-navy bg-stone px-4 py-3 transition-[opacity,transform] duration-700 ease-[var(--ease)]"
      style={{ opacity: show ? 1 : 0, transform: show ? "none" : "translateY(12px)", pointerEvents: show ? "auto" : "none" }}
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
    >
      <span className="t-mono">{reference}</span>
      <span className="t-label">{label}</span>
      <span className="btn-arrow" aria-hidden="true" />
    </a>
  );
}
