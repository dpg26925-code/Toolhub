import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site-layout";
import { abs } from "@/lib/site";
import { CONTACT_CONFIG } from "@/lib/contact-config";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Nexatools — Fast, Private Online Tools & Calculators" },
      { name: "description", content: "Learn about Nexatools: our mission, privacy-first browser architecture, formula verification standards, and the team building free online calculators and utilities." },
      { property: "og:title", content: "About Nexatools — Fast, Private Online Tools & Calculators" },
      { property: "og:description", content: "Discover how Nexatools builds fast, private, browser-based calculators and utilities for developers, creators, and global professionals." },
      { property: "og:url", content: abs("/about") },
    ],
    links: [{ rel: "canonical", href: abs("/about") }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteLayout>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-bold tracking-tight">About Nexatools</h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Nexatools is an independent web utility platform built to give developers, creators, students, accountants, and small business owners fast, accurate, and privacy-respecting tools in one clean workspace — with zero downloads and no mandatory sign-ups.
        </p>

        <section className="mt-10 space-y-4">
          <h2 className="text-2xl font-bold tracking-tight">Our Mission</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Everyday workflows — from compressing images for Core Web Vitals and balancing chemistry equations to computing Philippine BIR VAT, DOLE leave monetization, or TikTok LIVE payouts — shouldn&apos;t require installing bloated desktop software or uploading private files to unknown servers. Nexatools brings practical, transparent utilities together in a fast, accessible web interface that works equally well on desktop and mobile devices.
          </p>
        </section>

        <section className="mt-10 space-y-4">
          <h2 className="text-2xl font-bold tracking-tight">Privacy-First, In-Browser Architecture</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Whenever possible, Nexatools runs directly inside your browser using modern JavaScript and WebAssembly. Your PDFs, images, JSON payloads, and payroll figures stay on your own device and are never stored on our servers. For AI-powered utilities that require cloud inference, inputs are encrypted in transit via TLS 1.3 and never used to train models.
          </p>
        </section>

        <section className="mt-10 space-y-4">
          <h2 className="text-2xl font-bold tracking-tight">Formula Verification &amp; Editorial Standards</h2>
          <ul className="list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li><strong className="text-foreground">Statutory &amp; Mathematical Accuracy:</strong> Regional payroll, tax, and business calculators (such as Philippine BIR TRAIN Law VAT/EWT, DOLE 261/313 factors, CSC 0.0481927 leave monetization, and SEC eSPARC fee schedules) are modeled from published government circulars and updated as rules change.</li>
            <li><strong className="text-foreground">Transparent Formulas:</strong> Every priority calculator publishes its underlying formula, worked numeric examples, and FAQs right below the tool so you can verify every number yourself.</li>
            <li><strong className="text-foreground">Clear Disclaimers:</strong> Financial, tax, legal, and health calculators are clearly labeled as educational and planning estimates — never a substitute for licensed professional advice. See our full <Link to="/disclaimer" className="text-primary underline">Disclaimer</Link>.</li>
          </ul>
        </section>

        <section className="mt-10 space-y-4">
          <h2 className="text-2xl font-bold tracking-tight">How Nexatools Stays Free</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Core browser utilities and calculators are 100% free to use. We sustain server infrastructure, ongoing tool maintenance, and new feature development through non-intrusive advertising (Google AdSense), optional Pro plans for high-volume AI/API users, and clearly disclosed partner links.
          </p>
        </section>

        <section className="mt-10 rounded-2xl border bg-card p-6">
          <h2 className="text-xl font-bold tracking-tight">Get in Touch</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Spotted a bug, need a formula update, or want to suggest a new calculator? Visit our{" "}
            <Link to="/contact" className="text-primary underline">Contact page</Link> or email us directly at{" "}
            <a href={`mailto:${CONTACT_CONFIG.contactEmail}`} className="text-primary underline">
              {CONTACT_CONFIG.contactEmail}
            </a>.
          </p>
        </section>
      </article>
    </SiteLayout>
  );
}
