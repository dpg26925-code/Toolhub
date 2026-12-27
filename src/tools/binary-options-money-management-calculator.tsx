import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type Strategy = "fixed_percent" | "fixed_amount" | "compounding" | "martingale_cap";

interface TradeRow {
  trade: number;
  stake: number;
  result: "W" | "L";
  pnl: number;
  balance: number;
  status: "OK" | "STOP SESSION (TP)" | "STOP SESSION (SL)" | "INSUFFICIENT";
}

function buildDefaultResults(total: number, wins: number): Array<"W" | "L"> {
  const clampedWins = Math.max(0, Math.min(total, Math.round(wins)));
  // Distribute wins evenly across the session for a realistic default simulation
  const arr: Array<"W" | "L"> = [];
  let assigned = 0;
  for (let i = 0; i < total; i++) {
    const target = Math.round(((i + 1) * clampedWins) / total);
    if (target > assigned) {
      arr.push("W");
      assigned++;
    } else {
      arr.push("L");
    }
  }
  return arr;
}

const fmtUsd = (n: number) =>
  `${n < 0 ? "-" : ""}$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export default function BinaryOptionsMoneyManagementCalculator() {
  const [initialBalance, setInitialBalance] = useState(100);
  const [payoutRate, setPayoutRate] = useState(82);
  const [totalTrades, setTotalTrades] = useState(10);
  const [expectedWins, setExpectedWins] = useState(6);
  const [strategy, setStrategy] = useState<Strategy>("fixed_percent");
  const [riskPerTrade, setRiskPerTrade] = useState(2);
  const [reinvestRate, setReinvestRate] = useState(100);
  const [maxSteps, setMaxSteps] = useState(3);
  const [stopLossLimit, setStopLossLimit] = useState(10);
  const [takeProfitTarget, setTakeProfitTarget] = useState(15);
  const [outcomes, setOutcomes] = useState<Array<"W" | "L">>(() => buildDefaultResults(10, 6));

  const syncTrades = (nextTotal: number, nextWins: number) => {
    const t = Math.max(1, Math.min(50, Math.round(nextTotal) || 1));
    const w = Math.max(0, Math.min(t, Math.round(nextWins) || 0));
    setTotalTrades(t);
    setExpectedWins(w);
    setOutcomes(buildDefaultResults(t, w));
  };

  const toggleOutcome = (index: number) => {
    setOutcomes((prev) => {
      const next = [...prev];
      next[index] = next[index] === "W" ? "L" : "W";
      setExpectedWins(next.filter((x) => x === "W").length);
      return next;
    });
  };

  const handleStrategyChange = (next: Strategy) => {
    setStrategy(next);
    if (next === "fixed_amount" && riskPerTrade <= 5) {
      setRiskPerTrade(5);
    } else if (next !== "fixed_amount" && riskPerTrade > 20) {
      setRiskPerTrade(2);
    }
  };

  const resetAll = () => {
    setInitialBalance(100);
    setPayoutRate(82);
    setTotalTrades(10);
    setExpectedWins(6);
    setStrategy("fixed_percent");
    setRiskPerTrade(2);
    setReinvestRate(100);
    setMaxSteps(3);
    setStopLossLimit(10);
    setTakeProfitTarget(15);
    setOutcomes(buildDefaultResults(10, 6));
  };

  const sim = useMemo(() => {
    const startBal = Math.max(1, initialBalance || 1);
    const p = Math.max(0.5, Math.min(1, (payoutRate || 82) / 100));
    const breakEvenWinRate = (1 / (1 + p)) * 100;
    const actualWins = outcomes.filter((o) => o === "W").length;
    const actualWinRate = outcomes.length > 0 ? (actualWins / outcomes.length) * 100 : 0;
    const winProb = outcomes.length > 0 ? actualWins / outcomes.length : 0;
    const expectancyPerDollar = winProb * p - (1 - winProb);

    const baseStake =
      strategy === "fixed_amount"
        ? Math.max(0.01, riskPerTrade)
        : Math.max(0.01, startBal * (Math.max(0.1, riskPerTrade) / 100));
    const martingaleMult = (100 + payoutRate) / Math.max(1, payoutRate);

    let balance = startBal;
    let peak = startBal;
    let maxDrawdownPct = 0;
    let prevStake = baseStake;
    let prevProfit = 0;
    let prevResult: "W" | "L" | null = null;
    let lossStreak = 0;
    const slFloor = startBal * (1 - Math.max(0, stopLossLimit) / 100);
    const tpCeiling = startBal * (1 + Math.max(0, takeProfitTarget) / 100);

    const rows: TradeRow[] = [];

    for (let i = 0; i < outcomes.length; i++) {
      const res = outcomes[i];
      let stake = baseStake;

      if (strategy === "fixed_percent") {
        stake = balance * (Math.max(0.1, riskPerTrade) / 100);
      } else if (strategy === "fixed_amount") {
        stake = Math.min(Math.max(0.01, riskPerTrade), balance);
      } else if (strategy === "compounding") {
        if (i === 0 || prevResult !== "W") {
          stake = Math.min(baseStake, balance);
        } else {
          stake = Math.min(prevStake + prevProfit * (Math.max(0, Math.min(100, reinvestRate)) / 100), balance);
        }
      } else if (strategy === "martingale_cap") {
        if (i === 0 || prevResult === "W" || lossStreak >= Math.max(1, maxSteps)) {
          stake = Math.min(baseStake, balance);
        } else {
          stake = Math.min(prevStake * martingaleMult, balance);
        }
      }

      stake = Math.max(0, Number(stake.toFixed(2)));
      let pnl = 0;
      let status: TradeRow["status"] = "OK";

      if (balance <= 0 || stake <= 0) {
        status = "INSUFFICIENT";
      } else {
        if (res === "W") {
          pnl = Number((stake * p).toFixed(2));
          balance = Number((balance + pnl).toFixed(2));
          lossStreak = 0;
        } else {
          pnl = Number((-stake).toFixed(2));
          balance = Number(Math.max(0, balance + pnl).toFixed(2));
          lossStreak += 1;
        }

        if (balance > peak) peak = balance;
        const dd = peak > 0 ? ((peak - balance) / peak) * 100 : 0;
        if (dd > maxDrawdownPct) maxDrawdownPct = dd;

        if (stopLossLimit > 0 && balance <= slFloor) {
          status = "STOP SESSION (SL)";
        } else if (takeProfitTarget > 0 && balance >= tpCeiling) {
          status = "STOP SESSION (TP)";
        }
      }

      prevStake = stake;
      prevProfit = pnl;
      prevResult = res;

      rows.push({
        trade: i + 1,
        stake,
        result: res,
        pnl,
        balance,
        status,
      });
    }

    const netProfit = Number((balance - startBal).toFixed(2));
    const netProfitPct = (netProfit / startBal) * 100;

    return {
      rows,
      endingBalance: balance,
      netProfit,
      netProfitPct,
      breakEvenWinRate,
      actualWinRate,
      maxDrawdownPct,
      expectancyPerDollar,
      martingaleMult,
    };
  }, [initialBalance, payoutRate, outcomes, strategy, riskPerTrade, reinvestRate, maxSteps, stopLossLimit, takeProfitTarget]);

  const exportCsv = () => {
    const header = "Trade #,Stake ($),Result,P/L ($),Running Balance ($),Status";
    const lines = sim.rows.map(
      (r) => `${r.trade},${r.stake.toFixed(2)},${r.result === "W" ? "WIN" : "LOSS"},${r.pnl.toFixed(2)},${r.balance.toFixed(2)},"${r.status}"`,
    );
    const csv = [header, ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `binary-options-plan-${strategy}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Trading plan exported to CSV");
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <Label htmlFor="bo-bal">Initial Balance ($)</Label>
          <Input
            id="bo-bal"
            type="number"
            min={1}
            step={10}
            value={initialBalance}
            onChange={(e) => setInitialBalance(Math.max(1, Number(e.target.value) || 1))}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="bo-payout">Broker Payout Rate (%)</Label>
          <Input
            id="bo-payout"
            type="number"
            min={50}
            max={100}
            step={1}
            value={payoutRate}
            onChange={(e) => setPayoutRate(Math.max(50, Math.min(100, Number(e.target.value) || 50)))}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="bo-strategy">Money Management Strategy</Label>
          <select
            id="bo-strategy"
            className="mt-1 h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={strategy}
            onChange={(e) => handleStrategyChange(e.target.value as Strategy)}
          >
            <option value="fixed_percent">Fixed % of Balance</option>
            <option value="fixed_amount">Fixed Dollar Stake ($)</option>
            <option value="compounding">Compounding (Profit Reinvest)</option>
            <option value="martingale_cap">Capped Martingale (Masaniello Lite)</option>
          </select>
        </div>

        <div>
          <Label htmlFor="bo-risk">
            {strategy === "fixed_amount" ? "Stake per Trade ($)" : "Base Risk per Trade (%)"}
          </Label>
          <Input
            id="bo-risk"
            type="number"
            min={0.1}
            step={strategy === "fixed_amount" ? 1 : 0.5}
            value={riskPerTrade}
            onChange={(e) => setRiskPerTrade(Math.max(0.1, Number(e.target.value) || 0.1))}
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="bo-total">Total Trades in Session (1–50)</Label>
          <Input
            id="bo-total"
            type="number"
            min={1}
            max={50}
            value={totalTrades}
            onChange={(e) => syncTrades(Number(e.target.value), expectedWins)}
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="bo-wins">Expected Wins (0–{totalTrades})</Label>
          <Input
            id="bo-wins"
            type="number"
            min={0}
            max={totalTrades}
            value={expectedWins}
            onChange={(e) => syncTrades(totalTrades, Number(e.target.value))}
            className="mt-1"
          />
        </div>

        {strategy === "compounding" && (
          <div>
            <Label htmlFor="bo-reinvest">Profit Reinvestment Rate (%)</Label>
            <Input
              id="bo-reinvest"
              type="number"
              min={0}
              max={100}
              value={reinvestRate}
              onChange={(e) => setReinvestRate(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
              className="mt-1"
            />
          </div>
        )}

        {strategy === "martingale_cap" && (
          <div>
            <Label htmlFor="bo-steps">Max Martingale Steps (×{sim.martingaleMult.toFixed(2)})</Label>
            <Input
              id="bo-steps"
              type="number"
              min={1}
              max={8}
              value={maxSteps}
              onChange={(e) => setMaxSteps(Math.max(1, Math.min(8, Number(e.target.value) || 1)))}
              className="mt-1"
            />
          </div>
        )}

        <div>
          <Label htmlFor="bo-sl">Session Stop-Loss Limit (%)</Label>
          <Input
            id="bo-sl"
            type="number"
            min={0}
            max={100}
            value={stopLossLimit}
            onChange={(e) => setStopLossLimit(Math.max(0, Math.min(100, Number(e.target.value) || 0)))}
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="bo-tp">Session Take-Profit Target (%)</Label>
          <Input
            id="bo-tp"
            type="number"
            min={0}
            max={500}
            value={takeProfitTarget}
            onChange={(e) => setTakeProfitTarget(Math.max(0, Number(e.target.value) || 0))}
            className="mt-1"
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border bg-background p-4">
          <div className="text-xs text-muted-foreground">Ending Balance</div>
          <div className="mt-1 text-2xl font-bold">{fmtUsd(sim.endingBalance)}</div>
          <div className="mt-0.5 text-xs text-muted-foreground">Start: {fmtUsd(initialBalance)}</div>
        </div>
        <div className={`rounded-xl border p-4 ${sim.netProfit >= 0 ? "border-emerald-500/30 bg-emerald-500/5" : "border-destructive/30 bg-destructive/5"}`}>
          <div className="text-xs text-muted-foreground">Net Profit / Loss</div>
          <div className={`mt-1 text-2xl font-bold ${sim.netProfit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}`}>
            {sim.netProfit >= 0 ? "+" : ""}{fmtUsd(sim.netProfit)}
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {sim.netProfitPct >= 0 ? "+" : ""}{sim.netProfitPct.toFixed(2)}%
          </div>
        </div>
        <div className="rounded-xl border bg-background p-4">
          <div className="text-xs text-muted-foreground">Break-Even Win Rate</div>
          <div className="mt-1 text-2xl font-bold">{sim.breakEvenWinRate.toFixed(2)}%</div>
          <div className="mt-0.5 text-xs text-muted-foreground">At {payoutRate}% payout</div>
        </div>
        <div className="rounded-xl border bg-background p-4">
          <div className="text-xs text-muted-foreground">Actual Win Rate</div>
          <div className={`mt-1 text-2xl font-bold ${sim.actualWinRate >= sim.breakEvenWinRate ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"}`}>
            {sim.actualWinRate.toFixed(1)}%
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            Expectancy: {sim.expectancyPerDollar >= 0 ? "+" : ""}${sim.expectancyPerDollar.toFixed(3)}/$1
          </div>
        </div>
        <div className="rounded-xl border bg-background p-4">
          <div className="text-xs text-muted-foreground">Max Drawdown</div>
          <div className="mt-1 text-2xl font-bold">{sim.maxDrawdownPct.toFixed(2)}%</div>
          <div className="mt-0.5 text-xs text-muted-foreground">Peak-to-trough</div>
        </div>
      </div>

      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Click any <strong>WIN / LOSS</strong> pill below to simulate custom streaks in real time.
        </p>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={exportCsv}>
            Export CSV
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={resetAll}>
            Reset
          </Button>
        </div>
      </div>

      {/* Interactive Session Table */}
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5">Trade #</th>
              <th className="px-3 py-2.5">Stake</th>
              <th className="px-3 py-2.5">Result</th>
              <th className="px-3 py-2.5">P/L</th>
              <th className="px-3 py-2.5">Running Balance</th>
              <th className="px-3 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {sim.rows.map((r, idx) => (
              <tr key={r.trade} className="hover:bg-muted/20">
                <td className="px-3 py-2 font-mono text-xs">#{r.trade}</td>
                <td className="px-3 py-2 font-mono">{fmtUsd(r.stake)}</td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    onClick={() => toggleOutcome(idx)}
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold transition ${
                      r.result === "W"
                        ? "bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300"
                        : "bg-destructive/15 text-destructive hover:bg-destructive/25"
                    }`}
                  >
                    {r.result === "W" ? "WIN" : "LOSS"}
                  </button>
                </td>
                <td className={`px-3 py-2 font-mono font-medium ${r.pnl >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-destructive"}`}>
                  {r.pnl >= 0 ? "+" : ""}{fmtUsd(r.pnl)}
                </td>
                <td className="px-3 py-2 font-mono font-semibold">{fmtUsd(r.balance)}</td>
                <td className="px-3 py-2 text-xs">
                  {r.status === "OK" ? (
                    <span className="text-muted-foreground">Active</span>
                  ) : (
                    <span className={`inline-block rounded px-2 py-0.5 font-semibold ${
                      r.status === "STOP SESSION (TP)"
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                    }`}>
                      {r.status}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-muted-foreground">
        <strong>Disclaimer:</strong> Educational simulation only. Binary options carry high financial risk and are restricted in certain jurisdictions.
      </p>
    </div>
  );
}
