"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { MenuOverlay } from "./MenuOverlay";
import { MilanClock } from "@/components/ui/MilanClock";
import { navItems } from "@/lib/nav";
import { href, type Locale } from "@/lib/i18n";
import type { Dictionary } from "@/content/i18n/en";

/**
 * Fixed minimal navigation bar.
 * Ink colour adapts to the surface beneath it: any element with
 * data-nav="dark" (hero image, navy sections) flips the bar to white ink.
 * Once scrolled, the bar gains a solid surface and a bottom hairline.
 */
export function Nav({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  const evaluate = useCallback(() => {
    const y = window.scrollY;
    setScrolled(y > 24);
    // Probe the point just under the bar's centre line.
    const probe = 32;
    let isDark = false;
    document.querySelectorAll<HTMLElement>("[data-nav='dark']").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top <= probe && r.bottom >= probe) isDark = true;
    });
    setDark(isDark);
  }, []);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(evaluate);
    };
    evaluate();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [evaluate, pathname]);

  const isActive = (path: string) => pathname?.startsWith(href(locale, path));

  // Surface: transparent at the very top of dark heroes, solid otherwise.
  const surface = dark
    ? scrolled
      ? "bg-navy/95 text-white border-white/15"
      : "bg-transparent text-white border-transparent"
    : scrolled
      ? "bg-stone/95 text-navy border-navy-2/25"
      : "bg-transparent text-navy border-transparent";

  return (
    <>
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-[120] bg-navy px-4 py-3 t-label text-white">
        {dict.a11y.skip}
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-[80] border-b transition-[background-color,color,border-color] duration-700 ease-[var(--ease)] ${surface}`}
        style={{ height: "var(--nav-h)" }}
      >
        <div className="wrap flex h-full items-center justify-between gap-6">
          <Link href={href(locale)} aria-label={dict.a11y.home} className="shrink-0">
            <Logo className="h-[24px] w-auto md:h-[30px]" />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex xl:gap-10">
            {navItems.map((item) => (
              <Link
                key={item.key}
                href={href(locale, item.path)}
                aria-current={isActive(item.path) ? "page" : undefined}
                className="t-label u-wipe"
              >
                {dict.nav[item.key]}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-6">
            <span className="hidden 2xl:block">
              <MilanClock label={dict.nav.milan} />
            </span>
            <LocaleSwitcher locale={locale} label={dict.a11y.language} className="hidden md:flex" />
            <button
              ref={menuBtn}
              type="button"
              className="t-label flex items-center gap-3 lg:hidden"
              aria-expanded={open}
              aria-controls="menu-overlay"
              aria-label={dict.a11y.menuOpen}
              onClick={() => setOpen(true)}
            >
              <span>{dict.nav.menu}</span>
              <span aria-hidden="true" className="flex w-5 flex-col gap-[5px]">
                <span className="h-px w-full bg-current" />
                <span className="h-px w-3/5 self-end bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      <MenuOverlay
        open={open}
        onClose={() => {
          setOpen(false);
          menuBtn.current?.focus();
        }}
        locale={locale}
        dict={dict}
      />
    </>
  );
}
