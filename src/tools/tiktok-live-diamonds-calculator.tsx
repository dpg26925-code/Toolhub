import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type InputMode = "diamonds" | "coins" | "gift";

const COINS_PER_DIAMOND = 2; // ~50% Coin value converts to Creator Diamonds
const WEB_COIN_USD_COST = 0.0105; // ~$1.05 per 100 coins on web
const APP_COIN_USD_COST = 0.014; // ~$1.40 per 100 coins on App Store / Google Play

const GIFT_PRESETS = [
  { name: "Rose", coins: 1 },
  { name: "TikTok", coins: 1 },
  { name: "Finger Heart", coins: 5 },
  { name: "Doughnut", coins: 30 },
  { name: "Corgi", coins: 299 },
  { name: "Galaxy", coins: 1000 },
  { name: "Whale Diving", coins: 2150 },
  { name: "Lion", coins: 29999 },
  { name: "TikTok Universe", coins: 44999 },
];

const CURRENCIES: Record<string, { symbol: string; label: string; defaultRate: number }> = {
  USD: { symbol: "$", label: "USD ($)", defaultRate: 1 },
  PHP: { symbol: "₱", label: "PHP (₱)", defaultRate: 58.5 },
  VND: { symbol: "₫", label: "VND (₫)", defaultRate: 25400 },
  EUR: { symbol: "€", label: "EUR (€)", defaultRate: 0.92 },
  GBP: { symbol: "£", label: "GBP (£)", defaultRate: 0.79 },
  IDR: { symbol: "Rp ", label: "IDR (Rp)", defaultRate: 16200 },
};

const AGENCY_PRESETS = [0, 10, 15, 20, 30];

const fmtUsd = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function TikTokLiveDiamondsCalculator() {
  const [inputMode, setInputMode] = useState<InputMode>("diamonds");
  const [quantity, setQuantity] = useState(10000);
  const [selectedGift, setSelectedGift] = useState(GIFT_PRESETS[5].name); // Galaxy
  const [giftCount, setGiftCount] = useState(1);
  const [diamondUsdRate, setDiamondUsdRate] = useState(0.005);
  const [agencyCommissionPct, setAgencyCommissionPct] = useState(0);
  const [currency, setCurrency] = useState<string>("PHP");
  const [fxRate, setFxRate] = useState(CURRENCIES.PHP.defaultRate);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const calc = useMemo(() => {
    let coins = 0;
    let diamonds = 0;

    if (inputMode === "diamonds") {
      diamonds = Math.max(0, quantity || 0);
      coins = diamonds * COINS_PER_DIAMOND;
    } else if (inputMode === "coins") {
      coins = Math.max(0, quantity || 0);
      diamonds = coins / COINS_PER_DIAMOND;
    } else {
      const preset = GIFT_PRESETS.find((g) => g.name === selectedGift) ?? GIFT_PRESETS[0];
      coins = preset.coins * Math.max(1, giftCount || 1);
      diamonds = coins / COINS_PER_DIAMOND;
    }

    const rate = Math.max(0.0001, diamondUsdRate || 0.005);
    const agencyPct = Math.max(0, Math.min(100, agencyCommissionPct || 0));
    const grossCreatorUsd = diamonds * rate;
    const agencyFeeUsd = grossCreatorUsd * (agencyPct / 100);
    const netCreatorUsd = grossCreatorUsd - agencyFeeUsd;
    const estViewerCostWebUsd = coins * WEB_COIN_USD_COST;
    const estViewerCostAppUsd = coins * APP_COIN_USD_COST;
    const platformCutUsd = Math.max(0, estViewerCostWebUsd - grossCreatorUsd);

    const totalBase = Math.max(0.0001, estViewerCostWebUsd);
    const platformPctBar = Math.min(100, (platformCutUsd / totalBase) * 100);
    const agencyPctBar = Math.min(100 - platformPctBar, (agencyFeeUsd / totalBase) * 100);
    const creatorPctBar = Math.max(0, 100 - platformPctBar - agencyPctBar);

    const localNet = netCreatorUsd * Math.max(0, fxRate || 1);

    return {
      coins,
      diamonds,
      grossCreatorUsd,
      agencyFeeUsd,
      netCreatorUsd,
      estViewerCostWebUsd,
      estViewerCostAppUsd,
      platformCutUsd,
      platformPctBar,
      agencyPctBar,
      creatorPctBar,
      localNet,
    };
  }, [inputMode, quantity, selectedGift, giftCount, diamondUsdRate, agencyCommissionPct, fxRate]);

  const handleCurrencyChange = (code: string) => {
    setCurrency(code);
    setFxRate(CURRENCIES[code]?.defaultRate ?? 1);
  };

  const curSym = CURRENCIES[currency]?.symbol ?? "$";
  const fmtLocal = (n: number) =>
    `${curSym}${n.toLocaleString("en-US", { minimumFractionDigits: currency === "VND" || currency === "IDR" ? 0 : 2, maximumFractionDigits: currency === "VND" || currency === "IDR" ? 0 : 2 })}`;

  const copySummary = () => {
    const text = `TikTok LIVE Payout: ${calc.diamonds.toLocaleString()} Diamonds (${calc.coins.toLocaleString()} Coins) => Gross ${fmtUsd(calc.grossCreatorUsd)}, Agency (${agencyCommissionPct}%): -${fmtUsd(calc.agencyFeeUsd)}, Creator Net: ${fmtUsd(calc.netCreatorUsd)}${currency !== "USD" ? ` (${fmtLocal(calc.localNet)})` : ""}`;
    navigator.clipboard?.writeText(text);
    toast.success("TikTok LIVE payout summary copied");
  };

  return (
    <div className="space-y-6">
      {/* Mode Toggle */}
      <div className="grid gap-2 rounded-xl border bg-muted/40 p-1 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setInputMode("diamonds")}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
            inputMode === "diamonds" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          By Diamonds Received
        </button>
        <button
          type="button"
          onClick={() => setInputMode("coins")}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
            inputMode === "coins" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          By Gift Coins Sent
        </button>
        <button
          type="button"
          onClick={() => setInputMode("gift")}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
            inputMode === "gift" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          By Popular Gift Preset
        </button>
      </div>

      {/* Inputs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {inputMode === "gift" ? (
          <>
            <div>
              <Label htmlFor="tt-gift">TikTok LIVE Gift</Label>
              <select
                id="tt-gift"
                className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={selectedGift}
                onChange={(e) => setSelectedGift(e.target.value)}
              >
                {GIFT_PRESETS.map((g) => (
                  <option key={g.name} value={g.name}>
                    {g.name} ({g.coins.toLocaleString()} Coins)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="tt-gcount">Number of Gifts</Label>
              <Input
                id="tt-gcount"
                type="number"
                min={1}
                value={giftCount}
                onChange={(e) => setGiftCount(Math.max(1, Number(e.target.value) || 1))}
                className="mt-1"
              />
            </div>
          </>
        ) : (
          <div>
            <Label htmlFor="tt-qty">
              {inputMode === "diamonds" ? "Diamonds Received" : "Gift Coins Sent"}
            </Label>
            <Input
              id="tt-qty"
              type="number"
              min={0}
              step={100}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1"
            />
          </div>
        )}

        <div>
          <Label htmlFor="tt-agency">Agency Commission Split (%)</Label>
          <Input
            id="tt-agency"
            type="number"
            min={0}
            max={100}
            step={1}
            value={agencyCommissionPct}
            onChange={(e) => setAgencyCommissionPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
            className="mt-1"
          />
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {AGENCY_PRESETS.map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setAgencyCommissionPct(pct)}
                className={`rounded border px-2 py-0.5 text-xs transition ${
                  agencyCommissionPct === pct ? "border-primary bg-primary/10 font-semibold text-primary" : "bg-muted/40 hover:bg-muted"
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        <div>
          <Label htmlFor="tt-cur">Local Currency Display</Label>
          <select
            id="tt-cur"
            className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={currency}
            onChange={(e) => handleCurrencyChange(e.target.value)}
          >
            {Object.entries(CURRENCIES).map(([code, info]) => (
              <option key={code} value={code}>
                {info.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Advanced Rate Toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowAdvanced((s) => !s)}
          className="text-xs font-medium text-primary hover:underline"
        >
          {showAdvanced ? "▾ Hide Advanced Payout & FX Settings" : "▸ Advanced: Edit Diamond Rate ($0.005) & FX Rate"}
        </button>
        {showAdvanced && (
          <div className="mt-3 grid gap-4 rounded-xl border bg-muted/20 p-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="tt-drate">USD per Diamond (Default $0.005)</Label>
              <Input
                id="tt-drate"
                type="number"
                min={0.001}
                max={0.05}
                step={0.0005}
                value={diamondUsdRate}
                onChange={(e) => setDiamondUsdRate(Math.max(0.0001, Number(e.target.value) || 0.005))}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="tt-fx">Exchange Rate (1 USD → {currency})</Label>
              <Input
                id="tt-fx"
                type="number"
                min={0.01}
                step={0.1}
                value={fxRate}
                onChange={(e) => setFxRate(Math.max(0.01, Number(e.target.value) || 1))}
                className="mt-1"
              />
            </div>
          </div>
        )}
      </div>

      {/* 4 KPI Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-background p-4">
          <div className="text-xs text-muted-foreground">Diamonds Earned</div>
          <div className="mt-1 text-2xl font-bold">{calc.diamonds.toLocaleString("en-US", { maximumFractionDigits: 1 })}</div>
          <div className="mt-0.5 text-xs text-muted-foreground">{calc.coins.toLocaleString()} Gift Coins</div>
        </div>
        <div className="rounded-xl border bg-background p-4">
          <div className="text-xs text-muted-foreground">Creator Gross Payout</div>
          <div className="mt-1 text-2xl font-bold">{fmtUsd(calc.grossCreatorUsd)}</div>
          <div className="mt-0.5 text-xs text-muted-foreground">Before agency split</div>
        </div>
        <div className="rounded-xl border bg-background p-4">
          <div className="text-xs text-muted-foreground">Agency Commission ({agencyCommissionPct}%)</div>
          <div className="mt-1 text-2xl font-bold text-amber-600">{fmtUsd(calc.agencyFeeUsd)}</div>
          <div className="mt-0.5 text-xs text-muted-foreground">Creator keeps {100 - agencyCommissionPct}%</div>
        </div>
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
          <div className="text-xs text-muted-foreground">Creator Net Take-Home</div>
          <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {fmtUsd(calc.netCreatorUsd)}
          </div>
          {currency !== "USD" && (
            <div className="mt-0.5 text-xs font-medium text-muted-foreground">≈ {fmtLocal(calc.localNet)}</div>
          )}
        </div>
      </div>

      {/* Visual Revenue Split Bar */}
      <div className="space-y-2 rounded-xl border bg-background p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold">Estimated Viewer Spend → Creator Payout Breakdown</span>
          <span className="text-muted-foreground">
            Viewer Cost: ~{fmtUsd(calc.estViewerCostWebUsd)} (Web) / ~{fmtUsd(calc.estViewerCostAppUsd)} (Mobile App)
          </span>
        </div>
        <div className="flex h-4 w-full overflow-hidden rounded-full bg-muted">
          <div
            style={{ width: `${calc.creatorPctBar}%` }}
            className="bg-emerald-500 transition-all"
            title={`Creator Net: ${fmtUsd(calc.netCreatorUsd)}`}
          />
          {calc.agencyPctBar > 0 && (
            <div
              style={{ width: `${calc.agencyPctBar}%` }}
              className="bg-amber-500 transition-all"
              title={`Agency Split: ${fmtUsd(calc.agencyFeeUsd)}`}
            />
          )}
          <div
            style={{ width: `${calc.platformPctBar}%` }}
            className="bg-slate-400 dark:bg-slate-600 transition-all"
            title={`Platform Cut: ~${fmtUsd(calc.platformCutUsd)}`}
          />
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Creator Net ({calc.creatorPctBar.toFixed(1)}%)
          </span>
          {agencyCommissionPct > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-500" />
              Agency ({calc.agencyPctBar.toFixed(1)}%)
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-slate-400 dark:bg-slate-600" />
            TikTok Platform Cut (~{calc.platformPctBar.toFixed(1)}%)
          </span>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="button" variant="outline" size="sm" onClick={copySummary}>
          Copy Payout Summary
        </Button>
      </div>
    </div>
  );
}
