import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type AtomCounts = Record<string, number>;

function parseFormula(formula: string): AtomCounts {
  const clean = formula.trim().replace(/^\d+\s*/, "");
  let i = 0;

  function parseGroup(stopChar?: string): AtomCounts {
    const counts: AtomCounts = {};
    while (i < clean.length) {
      if (stopChar && clean[i] === stopChar) {
        i++;
        break;
      }
      if (clean[i] === "(" || clean[i] === "[") {
        const close = clean[i] === "(" ? ")" : "]";
        i++;
        const inner = parseGroup(close);
        let numStr = "";
        while (i < clean.length && /\d/.test(clean[i])) numStr += clean[i++];
        const mult = numStr ? parseInt(numStr, 10) : 1;
        for (const [el, cnt] of Object.entries(inner)) {
          counts[el] = (counts[el] || 0) + cnt * mult;
        }
      } else if (/[A-Z]/.test(clean[i])) {
        let el = clean[i++];
        while (i < clean.length && /[a-z]/.test(clean[i])) el += clean[i++];
        let numStr = "";
        while (i < clean.length && /\d/.test(clean[i])) numStr += clean[i++];
        const cnt = numStr ? parseInt(numStr, 10) : 1;
        counts[el] = (counts[el] || 0) + cnt;
      } else if (/\s|\^|\+|-|·|\./.test(clean[i])) {
        i++;
      } else {
        throw new Error(`Unexpected character "${clean[i]}" in "${formula}"`);
      }
    }
    return counts;
  }

  const res = parseGroup();
  if (Object.keys(res).length === 0) throw new Error(`Invalid formula "${formula}"`);
  return res;
}

// Exact rational arithmetic using BigInt for zero-precision-loss Gaussian elimination
type Frac = { n: bigint; d: bigint };

function absBig(a: bigint): bigint {
  return a < 0n ? -a : a;
}
function gcdBig(a: bigint, b: bigint): bigint {
  a = absBig(a);
  b = absBig(b);
  while (b !== 0n) {
    const t = a % b;
    a = b;
    b = t;
  }
  return a === 0n ? 1n : a;
}
function lcmBig(a: bigint, b: bigint): bigint {
  return absBig(a * b) / gcdBig(a, b);
}
function frac(n: bigint, d = 1n): Frac {
  if (d === 0n) throw new Error("Division by zero");
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcdBig(n, d);
  return { n: n / g, d: d / g };
}
const fSub = (a: Frac, b: Frac): Frac => frac(a.n * b.d - b.n * a.d, a.d * b.d);
const fMul = (a: Frac, b: Frac): Frac => frac(a.n * b.n, a.d * b.d);
const fDiv = (a: Frac, b: Frac): Frac => frac(a.n * b.d, a.d * b.n);

type BalanceResult =
  | { coeffs: number[]; balanced: string; atomCheck: Array<{ el: string; left: number; right: number }> }
  | { error: string };

function balanceEquation(eq: string): BalanceResult {
  try {
    const parts = eq.split(/=|->|→|=>/);
    if (parts.length !== 2) return { error: "Use format: Reactants -> Products (e.g. H2 + O2 = H2O)" };
    const [lhsRaw, rhsRaw] = parts.map((s) => s.trim());
    if (!lhsRaw || !rhsRaw) return { error: "Both reactants and products are required." };

    const leftTerms = lhsRaw.split("+").map((t) => t.trim().replace(/^\d+\s*/, "")).filter(Boolean);
    const rightTerms = rhsRaw.split("+").map((t) => t.trim().replace(/^\d+\s*/, "")).filter(Boolean);
    if (!leftTerms.length || !rightTerms.length) return { error: "Enter at least one reactant and one product." };

    const L = leftTerms.map(parseFormula);
    const R = rightTerms.map(parseFormula);
    const cols = L.length + R.length;
    const elements = Array.from(new Set([...L, ...R].flatMap((m) => Object.keys(m))));

    // Verify every element appears on both sides
    const leftEls = new Set(L.flatMap((m) => Object.keys(m)));
    const rightEls = new Set(R.flatMap((m) => Object.keys(m)));
    for (const el of elements) {
      if (!leftEls.has(el) || !rightEls.has(el)) {
        return { error: `Element "${el}" must appear on both sides of the equation.` };
      }
    }

    // Build matrix (rows = elements, cols = compounds; reactants +, products -)
    const M: Frac[][] = elements.map((el) => [
      ...L.map((m) => frac(BigInt(m[el] || 0))),
      ...R.map((m) => frac(BigInt(-(m[el] || 0)))),
    ]);

    // Reduced Row Echelon Form (RREF)
    const rows = M.length;
    const pivotCols: number[] = [];
    let r = 0;
    for (let c = 0; c < cols && r < rows; c++) {
      let piv = -1;
      for (let i = r; i < rows; i++) {
        if (M[i][c].n !== 0n) {
          piv = i;
          break;
        }
      }
      if (piv === -1) continue;
      [M[r], M[piv]] = [M[piv], M[r]];
      const pv = M[r][c];
      for (let j = c; j < cols; j++) M[r][j] = fDiv(M[r][j], pv);
      for (let i = 0; i < rows; i++) {
        if (i !== r && M[i][c].n !== 0n) {
          const factor = M[i][c];
          for (let j = c; j < cols; j++) M[i][j] = fSub(M[i][j], fMul(factor, M[r][j]));
        }
      }
      pivotCols.push(c);
      r++;
    }

    const freeCols: number[] = [];
    for (let c = 0; c < cols; c++) {
      if (!pivotCols.includes(c)) freeCols.push(c);
    }
    if (freeCols.length === 0) return { error: "No non-trivial solution exists for this equation." };

    // Set all free variables to 1 (works cleanly for standard 1D nullspace and yields a valid solution for multi-reaction systems)
    const sol: Frac[] = Array.from({ length: cols }, () => frac(0n));
    for (const fc of freeCols) sol[fc] = frac(1n);
    for (let i = 0; i < pivotCols.length; i++) {
      const pc = pivotCols[i];
      let val = frac(0n);
      for (const fc of freeCols) {
        val = fSub(val, fMul(M[i][fc], sol[fc]));
      }
      sol[pc] = val;
    }

    // Scale to smallest positive integers
    let commonDen = 1n;
    for (const f of sol) commonDen = lcmBig(commonDen, f.d);
    let ints = sol.map((f) => (f.n * commonDen) / f.d);
    if (ints.every((v) => v < 0n)) ints = ints.map((v) => -v);
    if (ints.some((v) => v <= 0n)) {
      return { error: "Equation cannot be balanced with positive coefficients — check your formulas." };
    }
    let g = ints[0];
    for (const v of ints) g = gcdBig(g, v);
    const coeffs = ints.map((v) => Number(v / g));

    const lStr = leftTerms.map((t, idx) => `${coeffs[idx] === 1 ? "" : coeffs[idx]}${t}`).join(" + ");
    const rStr = rightTerms.map((t, idx) => `${coeffs[L.length + idx] === 1 ? "" : coeffs[L.length + idx]}${t}`).join(" + ");

    const atomCheck = elements.map((el) => ({
      el,
      left: L.reduce((sum, m, idx) => sum + (m[el] || 0) * coeffs[idx], 0),
      right: R.reduce((sum, m, idx) => sum + (m[el] || 0) * coeffs[L.length + idx], 0),
    }));

    return { coeffs, balanced: `${lStr} → ${rStr}`, atomCheck };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Invalid chemical equation format." };
  }
}

const EXAMPLES = [
  "H2 + O2 -> H2O",
  "Fe + O2 -> Fe2O3",
  "C8H18 + O2 -> CO2 + H2O",
  "Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O",
  "KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2",
];

export default function ChemistryBalancer() {
  const [eq, setEq] = useState(EXAMPLES[0]);
  const [result, setResult] = useState<BalanceResult>(() => balanceEquation(EXAMPLES[0]));

  const runBalance = (input = eq) => {
    setEq(input);
    setResult(balanceEquation(input));
  };

  const copyResult = () => {
    if ("balanced" in result) {
      navigator.clipboard?.writeText(result.balanced);
      toast.success("Balanced equation copied");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={eq}
          onChange={(e) => setEq(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") runBalance();
          }}
          placeholder="e.g. Fe + O2 -> Fe2O3"
          className="font-mono"
        />
        <Button onClick={() => runBalance()}>Balance</Button>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-muted-foreground">Examples:</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => runBalance(ex)}
            className="rounded-md border bg-muted/40 px-2 py-1 font-mono transition hover:bg-muted"
          >
            {ex}
          </button>
        ))}
      </div>

      {"balanced" in result ? (
        <div className="space-y-3 rounded-lg border p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm text-muted-foreground">Balanced equation:</div>
            <Button variant="outline" size="sm" onClick={copyResult}>
              Copy
            </Button>
          </div>
          <div className="text-xl font-mono font-semibold">{result.balanced}</div>
          <div className="flex flex-wrap gap-2 pt-2 border-t text-xs">
            {result.atomCheck.map((a) => (
              <span key={a.el} className="rounded bg-secondary px-2 py-1 font-mono">
                {a.el}: {a.left} = {a.right} ✓
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
          {result.error}
        </div>
      )}
    </div>
  );
}
