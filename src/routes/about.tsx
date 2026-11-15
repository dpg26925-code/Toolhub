import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site-layout";
import { abs } from "@/lib/site";
import { CONTACT_CONFIG } from "@/lib/contact-config";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Why We Built Nexatools | Nexatools" },
      { name: "description", content: "Why we're building Nexatools." },
    ],
    links: [{ rel: "canonical", href: abs("/about") }],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <SiteLayout>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-bold tracking-tight">Our mission</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Online tool sites are usually cluttered, ad-heavy and slow. Nexatools is our attempt to fix that: one clean workspace with tools that feel fast, private and beautifully designed.
        </p>

        <h2 className="mt-12 text-2xl font-bold tracking-tight">Why Nexatools?</h2>
        <ul className="mt-4 space-y-3 text-muted-foreground">
          <li>• Utilities run in your browser whenever possible — your data doesn't leave your device.</li>
          <li>• AI tools built on top-tier models, priced fairly with credits, not upsells.</li>
          <li>• A single account for PDFs, images, dev utilities and AI.</li>
          <li>• API access so you can integrate tools directly into your workflow.</li>
        </ul>

        <p className="mt-12 text-sm text-muted-foreground">
          Have feedback or partnership inquiries? Reach us at{" "}
          <a href={`mailto:${CONTACT_CONFIG.contactEmail}`} className="text-primary hover:underline">
            {CONTACT_CONFIG.contactEmail}
          </a>.
        </p>
      </article>
    </SiteLayout>
  );
}
