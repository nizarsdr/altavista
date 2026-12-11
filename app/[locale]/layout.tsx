import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { grotesk, plexMono } from "../fonts";
import { Nav } from "@/components/layout/Nav";
import { Footer } from "@/components/layout/Footer";
import { Preloader } from "@/components/motion/Preloader";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { Cursor } from "@/components/motion/Cursor";
import { LegalModals } from "@/components/layout/LegalModals";
import { CookieBanner } from "@/components/layout/CookieBanner";

/** Runs before paint: skip the preloader on repeat visits and for reduced motion. */
const introScript = `try{if(sessionStorage.getItem('av-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.intro='seen'}catch(e){}`;
import { getDictionary, isLocale, locales, type Locale } from "@/lib/i18n";
import { company } from "@/content/site";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export const viewport: Viewport = {
  themeColor: "#141C2B",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(isLocale(locale) ? locale : "en");
  return {
    metadataBase: new URL(company.siteUrl),
    title: { default: dict.meta.title, template: `%s — ${dict.meta.siteName}` },
    description: dict.meta.description,
    icons: { icon: "/brand/favicon.svg" },
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries([...locales.map((l) => [l, `/${l}`]), ["x-default", "/en"]]),
    },
    openGraph: {
      type: "website",
      siteName: dict.meta.siteName,
      title: dict.meta.title,
      description: dict.meta.description,
      locale,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: dict.meta.siteName }],
    },
    twitter: { card: "summary_large_image", images: ["/og.png"] },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale as Locale);
  // Organisation schema. Address and phone values are PLACEHOLDERS (content/site.ts).
  const agentLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: company.name,
    url: `${company.siteUrl}/${locale}`,
    logo: `${company.siteUrl}/brand/alta-vista-logo-navy.svg`,
    email: company.email,
    areaServed: { "@type": "Country", name: "Italy" },
    parentOrganization: { "@type": "Organization", name: "LegaC Capital AG", url: company.endorsement.url },
    address: [
      { "@type": "PostalAddress", addressLocality: "Zug", addressCountry: "CH" },
      { "@type": "PostalAddress", addressLocality: "Milano", addressCountry: "IT" },
    ],
  };

  return (
    <html lang={locale} className={`${grotesk.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <noscript>
          <style>{`.av-preloader{display:none!important}`}</style>
        </noscript>
      </head>
      <body id="top">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(agentLd) }} />
        <Preloader />
        <SmoothScroll />
        <ScrollProgress />
        <Nav locale={locale} dict={dict} />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer locale={locale} dict={dict} />
        <div className="grain" aria-hidden="true" />
        <Cursor />
        <LegalModals labels={dict.legal} />
        <CookieBanner labels={dict.cookie} />
      </body>
    </html>
  );
}
