"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/brand/Logo";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { MilanClock } from "@/components/ui/MilanClock";
import { navItems } from "@/lib/nav";
import { href, type Locale } from "@/lib/i18n";
import type { Dictionary } from "@/content/i18n/en";

/**
 * Full-screen navy overlay menu (mobile and tablet).
 * Opens with a top-down shutter (clip-path). Traps focus, closes on Escape,
 * locks page scroll and closes on route change.
 */
export function MenuOverlay({
  open,
  onClose,
  locale,
  dict,
}: {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  dict: Dictionary;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const openRef = useRef(open);
  openRef.current = open;

  // Close on navigation (only if currently open)
  useEffect(() => {
    if (openRef.current) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const el = ref.current;
    const focusables = () =>
      Array.from(el?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    window.setTimeout(() => focusables()[0]?.focus(), 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const f = focusables();
        if (!f.length) return;
        const firstEl = f[0];
        const lastEl = f[f.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <div
      id="menu-overlay"
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={dict.nav.menu}
      aria-hidden={!open}
      inert={!open}
      className="surface-navy fixed inset-0 z-[100] flex flex-col transition-[clip-path] duration-[1000ms] ease-[var(--ease)] lg:hidden"
      style={{ clipPath: open ? "inset(0 0 0 0)" : "inset(0 0 100% 0)" }}
    >
      <div className="wrap flex items-center justify-between" style={{ height: "var(--nav-h)" }}>
        <Link href={href(locale)} aria-label={dict.a11y.home}>
          <Logo className="h-[24px] w-auto" />
        </Link>
        <button type="button" onClick={onClose} className="t-label flex items-center gap-3" aria-label={dict.a11y.menuClose}>
          <span>{dict.nav.close}</span>
          <span aria-hidden="true" className="relative block h-4 w-4">
            <span className="absolute left-0 top-1/2 h-px w-full rotate-45 bg-current" />
            <span className="absolute left-0 top-1/2 h-px w-full -rotate-45 bg-current" />
          </span>
        </button>
      </div>

      <nav aria-label="Primary" className="wrap mt-6 flex-1 overflow-y-auto">
        <ol className="rule-t">
          {navItems.map((item, i) => (
            <li
              key={item.key}
              className="rule-b"
              style={{
                transition: "opacity 0.9s var(--ease), transform 0.9s var(--ease)",
                transitionDelay: open ? `${0.25 + i * 0.05}s` : "0s",
                opacity: open ? 1 : 0,
                transform: open ? "none" : "translateY(12px)",
              }}
            >
              <Link href={href(locale, item.path)} className="flex items-baseline gap-5 py-4">
                <span className="t-mono mute w-6">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[clamp(2rem,9vw,3.5rem)] font-light leading-none tracking-[-0.035em]">
                  {dict.nav[item.key]}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <div className="wrap flex items-center justify-between py-6 rule-t">
        <LocaleSwitcher locale={locale} label={dict.a11y.language} />
        <MilanClock label={dict.nav.milan} />
      </div>
    </div>
  );
}
