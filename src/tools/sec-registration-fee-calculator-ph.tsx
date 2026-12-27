import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type EntityType = "stock_corp" | "opc" | "non_stock" | "partnership";

const fmtPHP = (n: number) =>
  `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function SecRegistrationFeeCalculatorPh() {
  const [entityType, setEntityType] = useState<EntityType>("stock_corp");
  const [authorizedCapitalStock, setAuthorizedCapitalStock] = useState(1_000_000);
  const [subscriptionPrice, setSubscriptionPrice] = useState(0);
  const [includeNameReservation, setIncludeNameReservation] = useState(true);
  const [includeStockTransferBook, setIncludeStockTransferBook] = useState(true);
  const [msmeDiscountPct, setMsmeDiscountPct] = useState(0);

  const needsCapital = entityType === "stock_corp" || entityType === "opc" || entityType === "partnership";
  const hasStbOption = entityType === "stock_corp" || entityType === "opc";

  const calc = useMemo(() => {
    let baseFilingFee = 0;
    let byLawsFee = 0;
    let capitalBasis = 0;

    if (entityType === "stock_corp" || entityType === "opc" || entityType === "partnership") {
      capitalBasis = Math.max(Math.max(0, authorizedCapitalStock || 0), Math.max(0, subscriptionPrice || 0));
      // 1/5 of 1% = 0.2% = 0.002, minimum ₱2,000
      baseFilingFee = Math.max(2000, capitalBasis * 0.002);
      byLawsFee = entityType === "stock_corp" ? 1010 : 0; // OPC & Partnership have no separate By-Laws fee
    } else {
      baseFilingFee = 1000;
      byLawsFee = 1010;
    }

    const discountPct = Math.max(0, Math.min(100, msmeDiscountPct || 0));
    const discountAmount = baseFilingFee * (discountPct / 100);
    const discountedFilingFee = baseFilingFee - discountAmount;

    // Legal Research Fee (LRF) = 1% of primary filing fee (min ₱10)
    const lrfFee = Math.max(10, Math.round(discountedFilingFee * 0.01 * 100) / 100);
    const nameReservationFee = includeNameReservation ? 100 : 0;
    const stbFee = includeStockTransferBook && (entityType === "stock_corp" || entityType === "opc") ? 470 : 0;

    const totalEstimatedSecFees = discountedFilingFee + byLawsFee + lrfFee + nameReservationFee + stbFee;

    return {
      capitalBasis,
      baseFilingFee,
      discountAmount,
      discountedFilingFee,
      byLawsFee,
      lrfFee,
      nameReservationFee,
      stbFee,
      totalEstimatedSecFees,
    };
  }, [entityType, authorizedCapitalStock, subscriptionPrice, includeNameReservation, includeStockTransferBook, msmeDiscountPct]);

  const copySummary = () => {
    const labelMap: Record<EntityType, string> = {
      stock_corp: "Domestic Stock Corporation",
      opc: "One Person Corporation (OPC)",
      non_stock: "Non-Stock Corporation",
      partnership: "Partnership",
    };
    const text = [
      `SEC Philippines Registration Fee Estimate (${labelMap[entityType]})`,
      ...(needsCapital ? [`Capital Basis: ${fmtPHP(calc.capitalBasis)}`] : []),
      `Articles Filing Fee: ${fmtPHP(calc.discountedFilingFee)}`,
      `Legal Research Fee (1% LRF): ${fmtPHP(calc.lrfFee)}`,
      ...(calc.byLawsFee > 0 ? [`By-Laws Registration Fee: ${fmtPHP(calc.byLawsFee)}`] : []),
      ...(calc.nameReservationFee > 0 ? [`Name Verification / Reservation: ${fmtPHP(calc.nameReservationFee)}`] : []),
      ...(calc.stbFee > 0 ? [`Stock & Transfer Book (STB): ${fmtPHP(calc.stbFee)}`] : []),
      `Total Estimated SEC Fees: ${fmtPHP(calc.totalEstimatedSecFees)}`,
    ].join("\n");
    navigator.clipboard?.writeText(text);
    toast.success("SEC fee breakdown copied");
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="sec-type">Entity Type</Label>
          <select
            id="sec-type"
            className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={entityType}
            onChange={(e) => setEntityType(e.target.value as EntityType)}
          >
            <option value="stock_corp">Domestic Stock Corporation</option>
            <option value="opc">One Person Corporation (OPC)</option>
            <option value="non_stock">Non-Stock Corporation / Association</option>
            <option value="partnership">Partnership</option>
          </select>
        </div>

        {needsCapital && (
          <div>
            <Label htmlFor="sec-acs">
              {entityType === "partnership" ? "Partnership Capital (₱)" : "Authorized Capital Stock (ACS, ₱)"}
            </Label>
            <Input
              id="sec-acs"
              type="number"
              min={0}
              step={100000}
              value={authorizedCapitalStock}
              onChange={(e) => setAuthorizedCapitalStock(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1"
            />
          </div>
        )}

        {needsCapital && entityType !== "partnership" && (
          <div>
            <Label htmlFor="sec-sub">Subscription Price (₱, optional)</Label>
            <Input
              id="sec-sub"
              type="number"
              min={0}
              step={100000}
              value={subscriptionPrice}
              onChange={(e) => setSubscriptionPrice(Math.max(0, Number(e.target.value) || 0))}
              className="mt-1"
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              SEC computes 0.2% on whichever is higher: ACS or Subscription Price.
            </p>
          </div>
        )}

        <div>
          <Label htmlFor="sec-msme">MSME Filing Fee Discount (%, optional)</Label>
          <Input
            id="sec-msme"
            type="number"
            min={0}
            max={100}
            step={5}
            value={msmeDiscountPct}
            onChange={(e) => setMsmeDiscountPct(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
            className="mt-1"
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Enter 0% for standard fees, or discount % if eligible under SEC MC No. 8 MSME relief.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={includeNameReservation}
            onChange={(e) => setIncludeNameReservation(e.target.checked)}
            className="h-4 w-4 rounded border-input"
          />
          Include Name Reservation (₱100)
        </label>
        {hasStbOption && (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={includeStockTransferBook}
              onChange={(e) => setIncludeStockTransferBook(e.target.checked)}
              className="h-4 w-4 rounded border-input"
            />
            Include Stock &amp; Transfer Book (₱470)
          </label>
        )}
      </div>

      {/* Fee Breakdown Table */}
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5">SEC Fee Component</th>
              <th className="px-4 py-2.5">Statutory Rule</th>
              <th className="px-4 py-2.5 text-right">Amount (PHP)</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            <tr>
              <td className="px-4 py-2.5 font-medium">Articles Filing Fee</td>
              <td className="px-4 py-2.5 text-xs text-muted-foreground">
                {needsCapital ? "1/5 of 1% (0.2%) of capital, min ₱2,000" : "Standard Non-Stock base fee"}
              </td>
              <td className="px-4 py-2.5 text-right font-mono">{fmtPHP(calc.baseFilingFee)}</td>
            </tr>
            {calc.discountAmount > 0 && (
              <tr>
                <td className="px-4 py-2.5 text-emerald-600 dark:text-emerald-400">
                  Less: MSME Filing Fee Discount ({msmeDiscountPct}%)
                </td>
                <td className="px-4 py-2.5 text-xs text-muted-foreground">SEC MC No. 8 (if eligible)</td>
                <td className="px-4 py-2.5 text-right font-mono text-emerald-600 dark:text-emerald-400">
                  -{fmtPHP(calc.discountAmount)}
                </td>
              </tr>
            )}
            <tr>
              <td className="px-4 py-2.5 font-medium">Legal Research Fee (LRF)</td>
              <td className="px-4 py-2.5 text-xs text-muted-foreground">1% of Filing Fee (min ₱10)</td>
              <td className="px-4 py-2.5 text-right font-mono">{fmtPHP(calc.lrfFee)}</td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-medium">By-Laws Registration Fee</td>
              <td className="px-4 py-2.5 text-xs text-muted-foreground">
                {calc.byLawsFee > 0 ? "Required for Stock / Non-Stock" : "Not required for OPC / Partnership"}
              </td>
              <td className="px-4 py-2.5 text-right font-mono">{fmtPHP(calc.byLawsFee)}</td>
            </tr>
            <tr>
              <td className="px-4 py-2.5 font-medium">Name Verification / Reservation</td>
              <td className="px-4 py-2.5 text-xs text-muted-foreground">SEC eSPARC reservation</td>
              <td className="px-4 py-2.5 text-right font-mono">{fmtPHP(calc.nameReservationFee)}</td>
            </tr>
            {hasStbOption && (
              <tr>
                <td className="px-4 py-2.5 font-medium">Stock &amp; Transfer Book (STB)</td>
                <td className="px-4 py-2.5 text-xs text-muted-foreground">Registration of corporate books</td>
                <td className="px-4 py-2.5 text-right font-mono">{fmtPHP(calc.stbFee)}</td>
              </tr>
            )}
            <tr className="bg-primary/5 text-base font-bold">
              <td className="px-4 py-3" colSpan={2}>Total Estimated SEC Fees</td>
              <td className="px-4 py-3 text-right font-mono text-primary">{fmtPHP(calc.totalEstimatedSecFees)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          <strong>Disclaimer:</strong> Estimate based on standard Philippine SEC statutory formulas. Final assessed fees are generated officially via the SEC eSPARC portal.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={copySummary}>
          Copy Fee Breakdown
        </Button>
      </div>
    </div>
  );
}
