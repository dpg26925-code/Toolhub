import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const CSC_CONSTANT_FACTOR = 0.0481927; // 12 / 249 (CSC MC No. 2, s. 2016)
const PRIVATE_DE_MINIMIS_VL_CAP = 10; // Max 10 days VL/SIL tax-exempt per year (BIR)

type Sector = "private" | "government";
type SalaryMode = "monthly" | "daily";
type FactorChoice = "261" | "313" | "custom";

const fmtPHP = (n: number) =>
  `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function LeaveConversionCalculatorPh() {
  const [sector, setSector] = useState<Sector>("private");
  const [salaryInputMode, setSalaryInputMode] = useState<SalaryMode>("monthly");
  const [salaryAmount, setSalaryAmount] = useState(30000);
  const [factorChoice, setFactorChoice] = useState<FactorChoice>("261");
  const [customMonthlyDays, setCustomMonthlyDays] = useState(22);
  const [vacationLeaveDays, setVacationLeaveDays] = useState(10);
  const [sickLeaveDays, setSickLeaveDays] = useState(5);

  const calc = useMemo(() => {
    const salary = Math.max(0, salaryAmount || 0);
    const vlDays = Math.max(0, vacationLeaveDays || 0);
    const slDays = Math.max(0, sickLeaveDays || 0);

    let dailyRate = 0;
    let vlAmount = 0;
    let slAmount = 0;
    let taxExemptAmount = 0;
    let taxableAmount = 0;
    let exemptVlDays = 0;
    let taxableVlDays = 0;

    if (sector === "private") {
      if (salaryInputMode === "daily") {
        dailyRate = salary;
      } else {
        const annualFactor =
          factorChoice === "261"
            ? 261
            : factorChoice === "313"
              ? 313
              : Math.max(1, (customMonthlyDays || 22) * 12);
        dailyRate = (salary * 12) / annualFactor;
      }
      vlAmount = dailyRate * vlDays;
      slAmount = dailyRate * slDays;

      exemptVlDays = Math.min(vlDays, PRIVATE_DE_MINIMIS_VL_CAP);
      taxableVlDays = Math.max(0, vlDays - PRIVATE_DE_MINIMIS_VL_CAP);

      taxExemptAmount = dailyRate * exemptVlDays;
      taxableAmount = dailyRate * taxableVlDays + slAmount;
    } else {
      // Government Sector (CSC / DBM): Monthly Salary * Leave Credits * 0.0481927
      dailyRate = salary * CSC_CONSTANT_FACTOR;
      vlAmount = dailyRate * vlDays;
      slAmount = dailyRate * slDays;
      exemptVlDays = vlDays;
      taxableVlDays = 0;
      taxExemptAmount = vlAmount + slAmount;
      taxableAmount = 0;
    }

    const grossMonetization = vlAmount + slAmount;
    return {
      dailyRate,
      vlAmount,
      slAmount,
      taxExemptAmount,
      taxableAmount,
      grossMonetization,
      exemptVlDays,
      taxableVlDays,
      totalDays: vlDays + slDays,
    };
  }, [sector, salaryInputMode, salaryAmount, factorChoice, customMonthlyDays, vacationLeaveDays, sickLeaveDays]);

  const copyBreakdown = () => {
    const summary = [
      `Philippine Leave Conversion (${sector === "private" ? "Private Sector - DOLE/BIR" : "Government Sector - CSC 0.0481927"})`,
      `Equivalent Daily Rate: ${fmtPHP(calc.dailyRate)}`,
      `Vacation Leave / SIL (${vacationLeaveDays} days): ${fmtPHP(calc.vlAmount)}`,
      `Sick Leave (${sickLeaveDays} days): ${fmtPHP(calc.slAmount)}`,
      `Total Gross Monetization: ${fmtPHP(calc.grossMonetization)}`,
      `BIR Tax-Exempt Portion: ${fmtPHP(calc.taxExemptAmount)}`,
      `Taxable Portion: ${fmtPHP(calc.taxableAmount)}`,
    ].join("\n");
    navigator.clipboard?.writeText(summary);
    toast.success("Leave conversion breakdown copied");
  };

  return (
    <div className="space-y-6">
      {/* Sector Toggle Tabs */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border bg-muted/40 p-1">
        <button
          type="button"
          onClick={() => setSector("private")}
          className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
            sector === "private" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Private Sector (DOLE / BIR)
        </button>
        <button
          type="button"
          onClick={() => setSector("government")}
          className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
            sector === "government" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Government Sector (CSC / DBM)
        </button>
      </div>

      {/* Inputs */}
      <div className="grid gap-4 sm:grid-cols-2">
        {sector === "private" && (
          <div>
            <Label htmlFor="lc-mode">Salary Input Basis</Label>
            <select
              id="lc-mode"
              className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={salaryInputMode}
              onChange={(e) => {
                const next = e.target.value as SalaryMode;
                setSalaryInputMode(next);
                if (next === "daily" && salaryAmount > 5000) setSalaryAmount(1000);
                if (next === "monthly" && salaryAmount < 5000) setSalaryAmount(30000);
              }}
            >
              <option value="monthly">Monthly Basic Salary</option>
              <option value="daily">Daily Basic Wage</option>
            </select>
          </div>
        )}

        <div>
          <Label htmlFor="lc-salary">
            {sector === "government"
              ? "Highest Monthly Basic Salary (₱)"
              : salaryInputMode === "daily"
                ? "Daily Basic Wage (₱)"
                : "Monthly Basic Salary (₱)"}
          </Label>
          <Input
            id="lc-salary"
            type="number"
            min={0}
            step={500}
            value={salaryAmount}
            onChange={(e) => setSalaryAmount(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1"
          />
        </div>

        {sector === "private" && salaryInputMode === "monthly" && (
          <div>
            <Label htmlFor="lc-factor">DOLE Working Days Factor</Label>
            <select
              id="lc-factor"
              className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={factorChoice}
              onChange={(e) => setFactorChoice(e.target.value as FactorChoice)}
            >
              <option value="261">261 days/year (21.75/mo — 5-day workweek)</option>
              <option value="313">313 days/year (26.08/mo — 6-day workweek)</option>
              <option value="custom">Custom working days per month</option>
            </select>
          </div>
        )}

        {sector === "private" && salaryInputMode === "monthly" && factorChoice === "custom" && (
          <div>
            <Label htmlFor="lc-custom">Custom Working Days / Month</Label>
            <Input
              id="lc-custom"
              type="number"
              min={1}
              max={31}
              step={0.25}
              value={customMonthlyDays}
              onChange={(e) => setCustomMonthlyDays(Math.max(1, Number(e.target.value) || 22))}
              className="mt-1"
            />
          </div>
        )}

        <div>
          <Label htmlFor="lc-vl">Unused Vacation Leave / SIL Credits (days)</Label>
          <Input
            id="lc-vl"
            type="number"
            min={0}
            step={0.5}
            value={vacationLeaveDays}
            onChange={(e) => setVacationLeaveDays(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="lc-sl">Unused Sick Leave Credits (days)</Label>
          <Input
            id="lc-sl"
            type="number"
            min={0}
            step={0.5}
            value={sickLeaveDays}
            onChange={(e) => setSickLeaveDays(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1"
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-background p-4">
          <div className="text-xs text-muted-foreground">Equivalent Daily Rate</div>
          <div className="mt-1 text-2xl font-bold">{fmtPHP(calc.dailyRate)}</div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {sector === "government" ? "Monthly × 0.0481927 (CSC)" : "DOLE daily equivalent"}
          </div>
        </div>

        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
          <div className="text-xs text-muted-foreground">Total Gross Leave Conversion</div>
          <div className="mt-1 text-2xl font-bold">{fmtPHP(calc.grossMonetization)}</div>
          <div className="mt-0.5 text-xs text-muted-foreground">{calc.totalDays} total leave days</div>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
          <div className="flex items-center justify-between gap-1">
            <span className="text-xs text-muted-foreground">Tax-Exempt Portion</span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              BIR Tax-Exempt
            </span>
          </div>
          <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {fmtPHP(calc.taxExemptAmount)}
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {sector === "government"
              ? "100% exempt for Gov't employees"
              : `Up to ${PRIVATE_DE_MINIMIS_VL_CAP} VL/SIL days (De Minimis)`}
          </div>
        </div>

        <div className="rounded-xl border bg-background p-4">
          <div className="text-xs text-muted-foreground">Taxable Portion</div>
          <div className="mt-1 text-2xl font-bold">{fmtPHP(calc.taxableAmount)}</div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {calc.taxableAmount > 0
              ? "May absorb into ₱90,000 bonus cap"
              : "No taxable excess"}
          </div>
        </div>
      </div>

      {/* Detailed VL vs SL Breakdown */}
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5">Leave Type</th>
              <th className="px-4 py-2.5">Days</th>
              <th className="px-4 py-2.5">Gross Amount</th>
              <th className="px-4 py-2.5">BIR Tax Treatment</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            <tr>
              <td className="px-4 py-2.5 font-medium">Vacation Leave / SIL (Exempt)</td>
              <td className="px-4 py-2.5">{calc.exemptVlDays}</td>
              <td className="px-4 py-2.5 font-mono">{fmtPHP(calc.dailyRate * calc.exemptVlDays)}</td>
              <td className="px-4 py-2.5 text-xs text-emerald-600 dark:text-emerald-400">Tax-Exempt De Minimis</td>
            </tr>
            {calc.taxableVlDays > 0 && (
              <tr>
                <td className="px-4 py-2.5 font-medium">Vacation Leave (Excess &gt; 10 days)</td>
                <td className="px-4 py-2.5">{calc.taxableVlDays}</td>
                <td className="px-4 py-2.5 font-mono">{fmtPHP(calc.dailyRate * calc.taxableVlDays)}</td>
                <td className="px-4 py-2.5 text-xs text-amber-600">Taxable (or ₱90k bonus cap)</td>
              </tr>
            )}
            <tr>
              <td className="px-4 py-2.5 font-medium">Sick Leave (SL)</td>
              <td className="px-4 py-2.5">{sickLeaveDays}</td>
              <td className="px-4 py-2.5 font-mono">{fmtPHP(calc.slAmount)}</td>
              <td className={`px-4 py-2.5 text-xs ${sector === "government" ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"}`}>
                {sector === "government" ? "100% Tax-Exempt (Gov't)" : "Taxable (or ₱90k bonus cap)"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Note: In the private sector, taxable excess leave conversion may still be tax-exempt if your total 13th Month Pay &amp; Other Benefits remain within the ₱90,000 BIR annual ceiling.
        </p>
        <Button type="button" variant="outline" size="sm" onClick={copyBreakdown}>
          Copy Breakdown
        </Button>
      </div>
    </div>
  );
}
