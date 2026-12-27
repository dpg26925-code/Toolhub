import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type TabMode = "invoice" | "payable" | "nonvat";
type VatMode = "exclusive" | "inclusive";

const VAT_RATE = 0.12;
const VAT_THRESHOLD = 3_000_000;
const EWT_OPTIONS = [0, 1, 2, 5, 10, 15];

const fmtPHP = (n: number) =>
  `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function BirVatCalculatorPh() {
  const [tab, setTab] = useState<TabMode>("invoice");

  // Tab 1: 12% VAT Invoice
  const [amount, setAmount] = useState(50000);
  const [vatMode, setVatMode] = useState<VatMode>("exclusive");
  const [ewtRate, setEwtRate] = useState(2);

  // Tab 2: VAT Payable (BIR 2550Q)
  const [vatableSales, setVatableSales] = useState(450000);
  const [vatablePurchases, setVatablePurchases] = useState(200000);
  const [priorExcessInputVat, setPriorExcessInputVat] = useState(0);

  // Tab 3: Non-VAT (3% Percentage Tax - BIR 2551Q)
  const [grossSales, setGrossSales] = useState(600000);
  const [isAnnual, setIsAnnual] = useState(false);
  const [show8PercentComparison, setShow8PercentComparison] = useState(true);

  const inv = useMemo(() => {
    const amt = Math.max(0, amount || 0);
    let sales = 0;
    let vat = 0;
    let gross = 0;
    if (vatMode === "exclusive") {
      sales = amt;
      vat = sales * VAT_RATE;
      gross = sales + vat;
    } else {
      gross = amt;
      sales = gross / (1 + VAT_RATE);
      vat = gross - sales;
    }
    const ewt = sales * (Math.max(0, ewtRate) / 100);
    const netCollectible = gross - ewt;
    return { sales, vat, gross, ewt, netCollectible };
  }, [amount, vatMode, ewtRate]);

  const pay = useMemo(() => {
    const outputVat = Math.max(0, vatableSales || 0) * VAT_RATE;
    const inputVat = Math.max(0, vatablePurchases || 0) * VAT_RATE + Math.max(0, priorExcessInputVat || 0);
    const vatPayable = Math.max(0, outputVat - inputVat);
    const excessInputVatCarryOver = Math.max(0, inputVat - outputVat);
    return { outputVat, inputVat, vatPayable, excessInputVatCarryOver };
  }, [vatableSales, vatablePurchases, priorExcessInputVat]);

  const nonVat = useMemo(() => {
    const sales = Math.max(0, grossSales || 0);
    const annualized = isAnnual ? sales : sales * 4;
    const percentageTax3 = sales * 0.03;
    const exceedsVatThreshold = annualized > VAT_THRESHOLD;
    const flatTax8Annual = Math.max(0, annualized - 250000) * 0.08;
    return { sales, annualized, percentageTax3, exceedsVatThreshold, flatTax8Annual };
  }, [grossSales, isAnnual]);

  const copyInvoiceBreakdown = () => {
    const text = [
      `BIR 12% VAT Invoice Breakdown (${vatMode === "exclusive" ? "VAT-Exclusive" : "VAT-Inclusive"})`,
      `VATable Sales (Net of VAT): ${fmtPHP(inv.sales)}`,
      `12% VAT: ${fmtPHP(inv.vat)}`,
      `Total Invoice Amount: ${fmtPHP(inv.gross)}`,
      ...(ewtRate > 0 ? [`Less ${ewtRate}% EWT (on VATable Sales): -${fmtPHP(inv.ewt)}`] : []),
      `Net Collectible / Payable: ${fmtPHP(inv.netCollectible)}`,
    ].join("\n");
    navigator.clipboard?.writeText(text);
    toast.success("Invoice breakdown copied");
  };

  return (
    <div className="space-y-6">
      {/* 3 Mode Tabs */}
      <div className="grid gap-2 rounded-xl border bg-muted/40 p-1 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => setTab("invoice")}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
            tab === "invoice" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          12% VAT Invoice
        </button>
        <button
          type="button"
          onClick={() => setTab("payable")}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
            tab === "payable" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          VAT Payable (2550Q)
        </button>
        <button
          type="button"
          onClick={() => setTab("nonvat")}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
            tab === "nonvat" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Non-VAT 3% (2551Q)
        </button>
      </div>

      {/* TAB 1: 12% VAT INVOICE */}
      {tab === "invoice" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="vat-amt">Amount (₱)</Label>
              <Input
                id="vat-amt"
                type="number"
                min={0}
                step={100}
                value={amount}
                onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="vat-mode">Calculation Mode</Label>
              <select
                id="vat-mode"
                className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={vatMode}
                onChange={(e) => setVatMode(e.target.value as VatMode)}
              >
                <option value="exclusive">VAT-Exclusive (Add 12% VAT)</option>
                <option value="inclusive">VAT-Inclusive (Extract 12% VAT)</option>
              </select>
            </div>
            <div>
              <Label htmlFor="vat-ewt">Expanded Withholding Tax (EWT %)</Label>
              <select
                id="vat-ewt"
                className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={ewtRate}
                onChange={(e) => setEwtRate(Number(e.target.value))}
              >
                {EWT_OPTIONS.map((rate) => (
                  <option key={rate} value={rate}>
                    {rate === 0 ? "0% (No EWT)" : `${rate}% EWT (on VATable Sales)`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5">Invoice Line Item</th>
                  <th className="px-4 py-2.5 text-right">Amount (PHP)</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="px-4 py-2.5">VATable Sales (Net of 12% VAT)</td>
                  <td className="px-4 py-2.5 text-right font-mono">{fmtPHP(inv.sales)}</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5">Add: 12% Value-Added Tax (VAT)</td>
                  <td className="px-4 py-2.5 text-right font-mono">{fmtPHP(inv.vat)}</td>
                </tr>
                <tr className="bg-muted/30 font-semibold">
                  <td className="px-4 py-2.5">Total Gross Invoice Amount</td>
                  <td className="px-4 py-2.5 text-right font-mono">{fmtPHP(inv.gross)}</td>
                </tr>
                {ewtRate > 0 && (
                  <tr>
                    <td className="px-4 py-2.5 text-amber-700 dark:text-amber-400">
                      Less: {ewtRate}% EWT (Form 2307 — based on VATable Sales)
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-amber-700 dark:text-amber-400">
                      -{fmtPHP(inv.ewt)}
                    </td>
                  </tr>
                )}
                <tr className="bg-primary/5 font-bold text-base">
                  <td className="px-4 py-3">Net Amount Collectible / Payable</td>
                  <td className="px-4 py-3 text-right font-mono text-primary">{fmtPHP(inv.netCollectible)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="outline" size="sm" onClick={copyInvoiceBreakdown}>
              Copy Invoice Breakdown
            </Button>
          </div>
        </div>
      )}

      {/* TAB 2: VAT PAYABLE (BIR FORM 2550Q) */}
      {tab === "payable" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="vp-sales">Total VATable Sales (Excl. VAT, ₱)</Label>
              <Input
                id="vp-sales"
                type="number"
                min={0}
                step={1000}
                value={vatableSales}
                onChange={(e) => setVatableSales(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="vp-purch">Total VATable Purchases (Excl. VAT, ₱)</Label>
              <Input
                id="vp-purch"
                type="number"
                min={0}
                step={1000}
                value={vatablePurchases}
                onChange={(e) => setVatablePurchases(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="vp-excess">Prior Quarter Excess Input VAT (₱)</Label>
              <Input
                id="vp-excess"
                type="number"
                min={0}
                step={500}
                value={priorExcessInputVat}
                onChange={(e) => setPriorExcessInputVat(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border bg-background p-4">
              <div className="text-xs text-muted-foreground">Output VAT (12%)</div>
              <div className="mt-1 text-2xl font-bold">{fmtPHP(pay.outputVat)}</div>
            </div>
            <div className="rounded-xl border bg-background p-4">
              <div className="text-xs text-muted-foreground">Total Input VAT Credits</div>
              <div className="mt-1 text-2xl font-bold">{fmtPHP(pay.inputVat)}</div>
            </div>
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
              <div className="text-xs text-muted-foreground">Net VAT Payable (2550Q)</div>
              <div className="mt-1 text-2xl font-bold text-primary">{fmtPHP(pay.vatPayable)}</div>
            </div>
            <div className="rounded-xl border bg-background p-4">
              <div className="text-xs text-muted-foreground">Excess Input VAT Carry-Over</div>
              <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {fmtPHP(pay.excessInputVatCarryOver)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: NON-VAT (3% PERCENTAGE TAX) */}
      {tab === "nonvat" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="nv-sales">Gross {isAnnual ? "Annual" : "Quarterly"} Sales / Receipts (₱)</Label>
              <Input
                id="nv-sales"
                type="number"
                min={0}
                step={10000}
                value={grossSales}
                onChange={(e) => setGrossSales(Math.max(0, Number(e.target.value) || 0))}
                className="mt-1"
              />
            </div>
            <div className="flex flex-col justify-end gap-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isAnnual}
                  onChange={(e) => setIsAnnual(e.target.checked)}
                  className="h-4 w-4 rounded border-input"
                />
                Input is Annual Sales (uncheck for Quarterly)
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={show8PercentComparison}
                  onChange={(e) => setShow8PercentComparison(e.target.checked)}
                  className="h-4 w-4 rounded border-input"
                />
                Compare with 8% Flat Income Tax (Self-Employed / Freelancer)
              </label>
            </div>
          </div>

          {nonVat.exceedsVatThreshold && (
            <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
              <strong>VAT Threshold Exceeded ({fmtPHP(nonVat.annualized)}/yr):</strong> Annual gross sales exceed ₱3,000,000. Under the TRAIN Law (RA 10963), you are required to register as a <strong>12% VAT</strong> taxpayer and are no longer eligible for Non-VAT 3% Percentage Tax or the 8% flat rate.
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
              <div className="text-xs text-muted-foreground">
                3% Percentage Tax ({isAnnual ? "Annual" : "Quarterly"} — 2551Q)
              </div>
              <div className="mt-1 text-2xl font-bold text-primary">{fmtPHP(nonVat.percentageTax3)}</div>
              <div className="mt-0.5 text-xs text-muted-foreground">Section 116 NIRC</div>
            </div>
            <div className="rounded-xl border bg-background p-4">
              <div className="text-xs text-muted-foreground">Projected Annual Gross Sales</div>
              <div className="mt-1 text-2xl font-bold">{fmtPHP(nonVat.annualized)}</div>
              <div className="mt-0.5 text-xs text-muted-foreground">
                {nonVat.exceedsVatThreshold ? "Exceeds ₱3,000,000 cap" : `₱${(VAT_THRESHOLD - nonVat.annualized).toLocaleString("en-PH")} below VAT cap`}
              </div>
            </div>
            {show8PercentComparison && (
              <div className="rounded-xl border bg-background p-4">
                <div className="text-xs text-muted-foreground">8% Flat Tax Option (Annual Est.)</div>
                <div className="mt-1 text-2xl font-bold">
                  {nonVat.exceedsVatThreshold ? "Not Eligible" : fmtPHP(nonVat.flatTax8Annual)}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  8% of excess over ₱250,000 (in lieu of 3% + ITR)
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
