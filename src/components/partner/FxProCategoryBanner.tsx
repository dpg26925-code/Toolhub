import React from "react";
import { FXPRO_PARTNER_URL } from "./FxProTraderCallout";
import { ExternalLink, TrendingUp, CheckCircle2 } from "lucide-react";

export const FxProCategoryBanner: React.FC = () => {
  return (
    <div className="mb-10 overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/30 via-card to-background p-6 shadow-sm">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Featured Financial Broker Partner</span>
          </div>

          <h3 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Power Your Trading Calculations with FxPro
          </h3>

          <p className="text-sm text-muted-foreground leading-relaxed">
            Take your risk management from calculation to live execution. Access 2,100+ CFD instruments across Forex, Indices, Metals, and Crypto with ultra-competitive spreads and premier cTrader / MT4 / MT5 platforms.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              0.0 Raw Spreads Available
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              NDD Ultra-Fast Execution
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Tier-1 Global Regulations
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2 lg:items-end">
          <a
            href={FXPRO_PARTNER_URL}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-emerald-500 hover:shadow-lg active:scale-95"
          >
            <span>Start Trading on FxPro</span>
            <ExternalLink className="h-4 w-4" />
          </a>
          <span className="text-[11px] text-muted-foreground/80">
            Direct Partner Portal
          </span>
        </div>
      </div>

      <div className="mt-5 border-t border-border/40 pt-3">
        <p className="text-[10px] text-muted-foreground/70">
          <strong>Affiliate Transparency:</strong> Nexatools receives compensation from our partner broker FxPro when accounts are registered via partner links. This helps keep all tools free for traders worldwide.
        </p>
      </div>
    </div>
  );
};

export default FxProCategoryBanner;
