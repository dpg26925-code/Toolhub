import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site-layout";
import { abs } from "@/lib/site";
import { CONTACT_CONFIG } from "@/lib/contact-config";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Nexatools" },
      { name: "description", content: "How Nexatools collects, stores, and protects your data — Google AdSense advertising cookies, analytics, account information, client-side processing, and your privacy rights." },
      { property: "og:title", content: "Privacy Policy — Nexatools" },
      { property: "og:description", content: "Learn how Nexatools handles Google AdSense cookies, analytics, account data, client-side tool processing, and your rights over your personal information." },
      { property: "og:url", content: abs("/privacy") },
    ],
    links: [{ rel: "canonical", href: abs("/privacy") }],
  }),
  component: () => (
    <SiteLayout>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="mt-4 text-sm text-muted-foreground">Last updated: December 27, 2026</p>
        <div className="prose prose-slate mt-8 max-w-none space-y-6 text-muted-foreground">
          <p>
            This Privacy Policy explains what personal information Nexatools (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) collects when you use{" "}
            <strong className="text-foreground">nexatools.cloud</strong> (the &quot;Service&quot;), why we collect it, how we store it, how advertising and analytics partners use cookies, and the rights you have over your data.
          </p>

          <h2 className="text-xl font-semibold text-foreground">1. Information We Collect</h2>
          <p><strong>Account data.</strong> When you voluntarily create an account, we store your email address, hashed password (via Supabase Auth), display name, avatar URL if provided, and your plan/credit balance. Most tools require no account.</p>
          <p><strong>Usage data.</strong> We log aggregate operational metrics such as which tool was invoked, timestamp, credit cost, and request status. We do not log or inspect the contents of your client-side tool inputs or outputs.</p>
          <p><strong>Payment data.</strong> Paid subscriptions are processed by LemonSqueezy. We receive only your subscription status, plan, and last four digits of your payment method — never full card numbers.</p>
          <p><strong>Analytics.</strong> We use Google Analytics 4 (measurement ID G-E57495G278) to understand aggregate site performance and traffic patterns.</p>

          <h2 className="text-xl font-semibold text-foreground">2. Google AdSense &amp; Third-Party Advertising Cookies</h2>
          <p>
            To keep our core tools free for global users, Nexatools displays advertisements served by <strong className="text-foreground">Google AdSense</strong> and Google-certified third-party ad vendors.
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Third-party vendors, including Google, use cookies (such as the DoubleClick / advertising cookies) to serve ads based on a user&apos;s prior visits to nexatools.cloud or other websites across the Internet.</li>
            <li>Google&apos;s use of advertising cookies enables Google and its partners to serve relevant ads to you based on your visit to this site and/or other sites on the Internet.</li>
            <li>You may opt out of personalized advertising at any time by visiting{" "}
              <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                Google Ads Settings
              </a>{" "}
              or{" "}
              <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                aboutads.info
              </a>.
            </li>
            <li>For visitors in the European Economic Area (EEA), the United Kingdom (UK), and Switzerland, personalized advertising cookies are only set in accordance with your consent choices via our Consent Management Platform (CMP).</li>
          </ul>
          <p>
            We also set essential first-party cookies for authentication sessions and UI theme preferences. You can disable cookies in your browser settings at any time, though some account features may not work as intended.
          </p>

          <h2 className="text-xl font-semibold text-foreground">3. Client-Side Tools (Privacy by Design)</h2>
          <p>Tools marked &quot;Client-side&quot; (including our calculators, Image Compressor, JSON Formatter, Base64, PDF Merge/Split, and Chemistry Balancer) execute entirely inside your web browser using JavaScript and WebAssembly. Your files and calculator inputs never leave your device and are never uploaded to our servers.</p>

          <h2 className="text-xl font-semibold text-foreground">4. Server-Side &amp; AI Tools</h2>
          <p>AI tools that consume credits (such as Summarize, Translate, Chat PDF, and OCR) transmit your submitted text over TLS 1.3 to our processing backend or AI provider. Inputs are processed in memory to fulfill your request and are not used by Nexatools to train AI models.</p>

          <h2 className="text-xl font-semibold text-foreground">5. Data Retention &amp; Sub-Processors</h2>
          <p>Account data is retained while your account remains active. Operational logs are retained for up to 90 days for security and abuse prevention, then anonymized. We share data only with essential infrastructure sub-processors: Supabase (database &amp; authentication), LemonSqueezy (payments), Google (Analytics, AdSense, Gemini AI), and Cloudflare (DNS &amp; edge security). We never sell your personal information.</p>

          <h2 className="text-xl font-semibold text-foreground">6. Your Privacy Rights (GDPR &amp; CCPA)</h2>
          <p>
            Depending on your jurisdiction (including the EEA, UK, California, and the Philippines Data Privacy Act), you have the right to access, export, correct, or request deletion of your personal data, and to withdraw consent for personalized advertising. Manage your account in Dashboard → Settings or email{" "}
            <a href={`mailto:${CONTACT_CONFIG.privacyEmail}`} className="text-primary underline">
              {CONTACT_CONFIG.privacyEmail}
            </a>. We respond to verified requests within 30 days.
          </p>

          <h2 className="text-xl font-semibold text-foreground">7. Security &amp; Children&apos;s Privacy</h2>
          <p>All traffic on nexatools.cloud is encrypted via HTTPS. Passwords are salted and hashed; database tables enforce row-level security. Nexatools is not directed at children under 13, and we do not knowingly collect personal data from children under 13.</p>

          <h2 className="text-xl font-semibold text-foreground">8. Contact Us</h2>
          <p>
            Questions about this Privacy Policy? Email{" "}
            <a href={`mailto:${CONTACT_CONFIG.privacyEmail}`} className="text-primary underline">
              {CONTACT_CONFIG.privacyEmail}
            </a>{" "}
            or visit our <Link to="/contact" className="text-primary underline">Contact page</Link>.
          </p>
        </div>
      </article>
    </SiteLayout>
  ),
});
