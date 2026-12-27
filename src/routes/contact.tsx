import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { abs } from "@/lib/site";
import { CONTACT_CONFIG } from "@/lib/contact-config";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — Support, Feedback & Partnerships | Nexatools" },
      { name: "description", content: "Contact the Nexatools team for technical support, calculator bug reports, privacy requests, or partnership inquiries." },
      { property: "og:title", content: "Contact Us — Nexatools" },
      { property: "og:description", content: "Reach the Nexatools team for support, feedback, privacy inquiries, or partnerships." },
      { property: "og:url", content: abs("/contact") },
    ],
    links: [{ rel: "canonical", href: abs("/contact") }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Support / Bug Report");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }
    const targetEmail =
      topic === "Privacy / GDPR / Data Request"
        ? CONTACT_CONFIG.privacyEmail
        : topic === "Partnerships & Advertising"
          ? CONTACT_CONFIG.contactEmail
          : CONTACT_CONFIG.supportEmail;

    const subject = encodeURIComponent(`[Nexatools] ${topic} — ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\nTopic: ${topic}\n\nMessage:\n${message.trim()}`,
    );
    window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
    toast.success(`Opening your email client to send to ${targetEmail}`);
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <header className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight">Contact Nexatools</h1>
          <p className="mt-3 text-base text-muted-foreground">
            Have a question about one of our calculators, spotted an inaccurate formula, or want to discuss partnerships? We typically reply within 1–2 business days.
          </p>
        </header>

        <div className="mt-10 grid gap-8 md:grid-cols-[1fr_1.4fr]">
          <div className="space-y-4">
            <div className="rounded-xl border bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground">Technical Support &amp; Bug Reports</h2>
              <p className="mt-1 text-xs text-muted-foreground">Tool errors, account help, or formula corrections.</p>
              <a href={`mailto:${CONTACT_CONFIG.supportEmail}`} className="mt-2 inline-block text-sm font-medium text-primary underline">
                {CONTACT_CONFIG.supportEmail}
              </a>
            </div>
            <div className="rounded-xl border bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground">General &amp; Partnerships</h2>
              <p className="mt-1 text-xs text-muted-foreground">Tool suggestions, media, and business inquiries.</p>
              <a href={`mailto:${CONTACT_CONFIG.contactEmail}`} className="mt-2 inline-block text-sm font-medium text-primary underline">
                {CONTACT_CONFIG.contactEmail}
              </a>
            </div>
            <div className="rounded-xl border bg-card p-5">
              <h2 className="text-sm font-semibold text-foreground">Privacy &amp; Data Requests</h2>
              <p className="mt-1 text-xs text-muted-foreground">GDPR, CCPA, or data deletion requests.</p>
              <a href={`mailto:${CONTACT_CONFIG.privacyEmail}`} className="mt-2 inline-block text-sm font-medium text-primary underline">
                {CONTACT_CONFIG.privacyEmail}
              </a>
            </div>
            <p className="text-xs text-muted-foreground">
              Looking for quick answers? Check our <Link to="/faq" className="text-primary underline">FAQ page</Link> or read our <Link to="/privacy" className="text-primary underline">Privacy Policy</Link>.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border bg-card p-6">
            <h2 className="text-lg font-semibold">Send a Message</h2>
            <div>
              <Label htmlFor="c-name">Your Name</Label>
              <Input
                id="c-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="c-email">Your Email</Label>
              <Input
                id="c-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="c-topic">Topic</Label>
              <select
                id="c-topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option>Support / Bug Report</option>
                <option>Formula or Data Correction</option>
                <option>New Tool Request</option>
                <option>Partnerships &amp; Advertising</option>
                <option>Privacy / GDPR / Data Request</option>
              </select>
            </div>
            <div>
              <Label htmlFor="c-msg">Message</Label>
              <textarea
                id="c-msg"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us the tool URL and how we can help..."
                className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
                required
              />
            </div>
            <Button type="submit" className="w-full">
              Send Message
            </Button>
          </form>
        </div>
      </div>
    </SiteLayout>
  );
}
