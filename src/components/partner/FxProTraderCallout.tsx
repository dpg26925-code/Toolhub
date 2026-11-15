import React from "react";
import { ShieldCheck, ExternalLink, Zap, Award } from "lucide-react";

interface FxProTraderCalloutProps {
  toolName?: string;
  className?: string;
}

export const FXPRO_PARTNER_URL = "https://direct-vn.pro/vi/partner/256f5243B";

export const FxProTraderCallout: React.FC<FxProTraderCalloutProps> = ({
  className = "",
}) => {
  return (
    <div
      className={`mt-6 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/20 via-card to-emerald-950/10 p-5 shadow-sm transition hover:border-emerald-500/50 ${className}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Recommended Broker Partner</span>
          </div>

          <h4 className="text-base font-semibold text-foreground">
            Execute this setup with institutional conditions on FxPro
          </h4>

          <p className="text-xs text-muted-foreground sm:text-sm">
            Trade with raw spreads from 0.0 pips, deep liquidity, and ultra-fast NDD execution on cTrader, MT4 &amp; MT5.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-muted-foreground/80">
            <span className="flex items-center gap-1">
              <Zap className="h-3 w-3 text-emerald-500" /> &lt; 14ms Execution
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Award className="h-3 w-3 text-emerald-500" /> Tier-1 Regulated
            </span>
            <span>•</span>
            <span>Negative Balance Protection</span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
          <a
            href={FXPRO_PARTNER_URL}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-emerald-500 hover:shadow-md active:scale-95"
          >
            <span>Open FxPro Account</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <span className="text-[10px] text-muted-foreground/70">Official Partner Link</span>
        </div>
      </div>

      <div className="mt-4 border-t border-border/40 pt-2.5">
        <p className="text-[10px] leading-relaxed text-muted-foreground/70">
          <strong>Affiliate Disclosure:</strong> Nexatools partners with trusted brokers like FxPro. When you open an account through our verified partner link, we may earn an affiliate commission at no extra cost to you. Trading CFDs involves significant risk of loss.
        </p>
      </div>
    </div>
  );
};

export default FxProTraderCallout;
