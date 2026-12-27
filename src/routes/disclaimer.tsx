import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site-layout";
import { abs } from "@/lib/site";
import { CONTACT_CONFIG } from "@/lib/contact-config";

export const Route = createFileRoute("/disclaimer")({
  head: () => ({
    meta: [
      { title: "Disclaimer — Financial, Tax, Health & Affiliate Disclosures | Nexatools" },
      { name: "description", content: "Important disclaimers for Nexatools calculators covering financial, trading, tax, payroll, health, educational simulations, and advertising/affiliate disclosures." },
      { property: "og:title", content: "Disclaimer — Nexatools" },
      { property: "og:description", content: "Read the Nexatools disclaimer for financial, tax, payroll, health, and trading calculators as well as advertising disclosures." },
      { property: "og:url", content: abs("/disclaimer") },
    ],
    links: [{ rel: "canonical", href: abs("/disclaimer") }],
  }),
  component: DisclaimerPage,
});

function DisclaimerPage() {
  return (
    <SiteLayout>
      <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-bold tracking-tight">Disclaimer</h1>
        <p className="mt-4 text-sm text-muted-foreground">Last updated: December 27, 2026</p>

        <div className="prose prose-slate mt-8 max-w-none space-y-6 text-muted-foreground">
          <p>
            The calculators, software utilities, articles, and reference tables published on{" "}
            <strong className="text-foreground">nexatools.cloud</strong> are provided strictly for general informational, planning, and educational purposes. While we strive to keep every formula accurate and up to date, Nexatools makes no warranties regarding the completeness, reliability, or suitability of any output for your specific situation.
          </p>

          <h2 className="text-xl font-semibold text-foreground">1. Financial, Trading &amp; Investment Calculators</h2>
          <p>
            Tools such as our Binary Options Money Management Calculator, Stock Profit Calculator, Forex Position Size Calculator, Crypto Profit Calculator, and ROI tools are <strong className="text-foreground">educational mathematical simulations only</strong>. Nothing on Nexatools constitutes financial, investment, or trading advice. Trading leveraged derivatives, forex, crypto, or binary options carries substantial risk of loss and may be restricted in your jurisdiction.
          </p>

          <h2 className="text-xl font-semibold text-foreground">2. Tax, Payroll &amp; Corporate Filing Calculators</h2>
          <p>
            Regional calculators — including Philippine BIR VAT / Withholding Tax, DOLE 13th Month Pay / Leave Conversion, SSS, PhilHealth, Pag-IBIG, and SEC Registration Fee estimators — are modeled on published statutory tables and circulars. Final tax liabilities, payroll deductions, and government assessments are determined solely by your employer, certified public accountant (CPA), or official portals (such as BIR eFPS/eBIRForms and SEC eSPARC).
          </p>

          <h2 className="text-xl font-semibold text-foreground">3. Health &amp; Medical Calculators</h2>
          <p>
            Health, dosage, BMI, and wellness calculators on Nexatools are for general educational reference only and do not constitute medical advice, diagnosis, or treatment. Always consult a licensed physician or qualified healthcare provider for clinical decisions.
          </p>

          <h2 className="text-xl font-semibold text-foreground">4. Probability &amp; Bankroll Simulators</h2>
          <p>
            Odds, bankroll, and Martingale calculators demonstrate statistical probability and risk-of-ruin mathematics for educational purposes. Nexatools does not operate, endorse, or promote gambling or betting services.
          </p>

          <h2 className="text-xl font-semibold text-foreground">5. Advertising &amp; Affiliate Disclosure</h2>
          <p>
            Nexatools displays third-party advertisements (including Google AdSense) and may include clearly labeled affiliate or partner links on selected pages. If you sign up or make a purchase through a partner link, we may earn a commission at no additional cost to you. Advertising and partner relationships never influence our mathematical formulas or editorial accuracy.
          </p>

          <h2 className="text-xl font-semibold text-foreground">6. Contact</h2>
          <p>
            If you spot an outdated statutory rate or formula error, please report it via our{" "}
            <Link to="/contact" className="text-primary underline">Contact page</Link> or email{" "}
            <a href={`mailto:${CONTACT_CONFIG.supportEmail}`} className="text-primary underline">
              {CONTACT_CONFIG.supportEmail}
            </a>.
          </p>
        </div>
      </article>
    </SiteLayout>
  );
}
