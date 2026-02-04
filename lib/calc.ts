export interface CalculatorInputs {
  marketingSpend: number;
  salesCost: number;
  onboardingCost: number;
  newCustomers: number;
  arpu: number;
  churnRate: number;
  grossMargin: number;
  industry: string;
}

export interface Metrics {
  cac: number;
  ltv: number;
  ratio: number;
  paybackMonths: number;
  mrr: number;
  arr: number;
  totalAcqCost: number;
  avgLifetimeMonths: number;
  monthlyGrossProfit: number;
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

export function computeMetrics(inputs: CalculatorInputs): Metrics {
  const totalAcqCost =
    inputs.marketingSpend +
    inputs.salesCost +
    inputs.onboardingCost * inputs.newCustomers;
  const cac = totalAcqCost / inputs.newCustomers;
  const ltv = (inputs.arpu * inputs.grossMargin) / inputs.churnRate;
  const ratio = ltv / cac;
  const avgLifetimeMonths = 1 / inputs.churnRate;
  const monthlyGrossProfit = inputs.arpu * inputs.grossMargin;
  const paybackMonths =
    monthlyGrossProfit > 0 ? cac / monthlyGrossProfit : Infinity;
  const mrr = inputs.arpu * inputs.newCustomers;
  const arr = mrr * 12;
  return {
    cac,
    ltv,
    ratio,
    paybackMonths,
    mrr,
    arr,
    totalAcqCost,
    avgLifetimeMonths,
    monthlyGrossProfit,
  };
}

export function normalizeInputs(raw: Partial<CalculatorInputs>): CalculatorInputs {
  return {
    marketingSpend: Number(raw.marketingSpend) || 0,
    salesCost: Number(raw.salesCost) || 0,
    onboardingCost: Number(raw.onboardingCost) || 0,
    newCustomers: Math.max(1, Number(raw.newCustomers) || 1),
    arpu: Number(raw.arpu) || 1,
    churnRate: clamp(Number(raw.churnRate) || 1, 0.001, 1),
    grossMargin: clamp(Number(raw.grossMargin) || 50, 0.01, 1),
    industry: (raw.industry as string) || "saas",
  };
}

export const DEFAULT_INPUTS: CalculatorInputs = {
  marketingSpend: 25000,
  salesCost: 15000,
  onboardingCost: 200,
  newCustomers: 50,
  arpu: 150,
  churnRate: 0.03,
  grossMargin: 0.75,
  industry: "saas",
};

export const BENCHMARKS: Record<
  string,
  { targetRatio: number; targetPayback: number; avgChurn: number; avgMargin: number; label: string }
> = {
  saas: { targetRatio: 3, targetPayback: 12, avgChurn: 5, avgMargin: 78, label: "SaaS" },
  ecommerce: { targetRatio: 2.5, targetPayback: 6, avgChurn: 8, avgMargin: 40, label: "E-Commerce" },
  marketplace: { targetRatio: 3, targetPayback: 12, avgChurn: 6, avgMargin: 65, label: "Marketplace" },
  fintech: { targetRatio: 3.5, targetPayback: 18, avgChurn: 4, avgMargin: 70, label: "Fintech" },
  other: { targetRatio: 3, targetPayback: 12, avgChurn: 5, avgMargin: 60, label: "General" },
};

export function ratioColor(ratio: number): "green" | "yellow" | "red" {
  return ratio >= 3 ? "green" : ratio >= 1 ? "yellow" : "red";
}

export function fmt(n: number): string {
  if (Math.abs(n) >= 1e6) return "$" + (n / 1e6).toFixed(1) + "M";
  if (Math.abs(n) >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
  return "$" + n.toFixed(0);
}

export function fmtN(n: number): string {
  return n.toLocaleString("en-US");
}

export function fmtP(n: number): string {
  return n.toFixed(1) + "%";
}

export interface Recommendation {
  icon: string;
  title: string;
  body: string;
  priority: "high" | "medium" | "low";
}

export function getRecommendations(
  m: Metrics,
  inputs: CalculatorInputs,
  simPctBelow1: number,
  simPctAbove3: number
): Recommendation[] {
  const b = BENCHMARKS[inputs.industry] ?? BENCHMARKS.other;
  const recs: Recommendation[] = [];

  if (m.ratio < 1) {
    recs.push({
      icon: "🚨",
      title: "Critical: Negative Unit Economics",
      body: `Your LTV:CAC is ${m.ratio.toFixed(2)}:1 — you're spending more to acquire customers than they're worth. Immediately pause or reduce paid acquisition and focus on improving retention or pricing.`,
      priority: "high",
    });
  } else if (m.ratio < 3) {
    recs.push({
      icon: "⚠️",
      title: "Improve LTV:CAC Ratio",
      body: `At ${m.ratio.toFixed(2)}:1, you're below the ${b.targetRatio}:1 target for ${b.label}. Focus on reducing churn, increasing ARPU, or lowering CAC to achieve sustainable growth.`,
      priority: "medium",
    });
  } else if (m.ratio > 5) {
    recs.push({
      icon: "🚀",
      title: "Opportunity: Invest More in Growth",
      body: `With an LTV:CAC of ${m.ratio.toFixed(2)}:1, you may be under-investing in acquisition. Consider increasing marketing spend to accelerate growth — you have significant headroom.`,
      priority: "low",
    });
  } else {
    recs.push({
      icon: "✅",
      title: "Strong Unit Economics",
      body: `Your ${m.ratio.toFixed(2)}:1 ratio exceeds the ${b.targetRatio}:1 benchmark. Maintain current trajectory and look for opportunities to scale.`,
      priority: "low",
    });
  }

  if (m.paybackMonths > 18) {
    recs.push({
      icon: "⏳",
      title: "Long Payback Period",
      body: `At ${m.paybackMonths.toFixed(1)} months, payback exceeds the ${b.targetPayback}-month benchmark. This strains cash flow. Consider: raising prices, upselling, reducing CAC, or securing longer contracts.`,
      priority: "high",
    });
  } else if (m.paybackMonths > b.targetPayback) {
    recs.push({
      icon: "⏱️",
      title: "Payback Period Above Target",
      body: `${m.paybackMonths.toFixed(1)} months payback is above the ${b.targetPayback}-month target. Optimize onboarding to drive faster time-to-value, or explore annual prepaid plans.`,
      priority: "medium",
    });
  }

  const churnPct = inputs.churnRate * 100;
  if (churnPct > b.avgChurn * 1.5) {
    recs.push({
      icon: "🔄",
      title: "High Churn Rate",
      body: `Your ${churnPct.toFixed(1)}% monthly churn is significantly above the ${b.label} average of ${b.avgChurn}%. Invest in customer success, improve onboarding, identify churn signals early, and consider exit surveys.`,
      priority: "high",
    });
  } else if (churnPct > b.avgChurn) {
    recs.push({
      icon: "📉",
      title: "Churn Above Industry Average",
      body: `At ${churnPct.toFixed(1)}%, your churn exceeds the ${b.avgChurn}% ${b.label} average. Even a 1% reduction could dramatically improve LTV. Consider cohort analysis to find patterns.`,
      priority: "medium",
    });
  }

  if (inputs.grossMargin * 100 < b.avgMargin - 10) {
    recs.push({
      icon: "💰",
      title: "Low Gross Margin",
      body: `${(inputs.grossMargin * 100).toFixed(0)}% gross margin is below the ${b.avgMargin}% ${b.label} benchmark. Review COGS: hosting costs, support costs, third-party fees. Automate where possible.`,
      priority: "medium",
    });
  }

  const totalAcq = inputs.marketingSpend + inputs.salesCost + inputs.onboardingCost * inputs.newCustomers;
  const salesPct = totalAcq > 0 ? (inputs.salesCost / totalAcq) * 100 : 0;
  if (salesPct > 60) {
    recs.push({
      icon: "👥",
      title: "Sales-Heavy Acquisition",
      body: `${salesPct.toFixed(0)}% of your acquisition cost is sales team. Consider product-led growth tactics, self-serve onboarding, or inbound marketing to reduce reliance on high-touch sales.`,
      priority: "medium",
    });
  }

  if (simPctBelow1 > 20) {
    recs.push({
      icon: "🎲",
      title: "High Downside Risk",
      body: `${simPctBelow1.toFixed(0)}% of simulations resulted in LTV:CAC below 1:1. Your model is sensitive to variability. Build margin of safety by diversifying acquisition channels and improving retention.`,
      priority: "high",
    });
  }

  recs.push({
    icon: "📊",
    title: "Track Cohort Metrics",
    body: "Segment LTV and churn by acquisition channel, customer segment, and time period. Aggregate metrics can mask underperforming segments. Weekly cohort reviews catch trends early.",
    priority: "low",
  });

  return recs;
}

export interface SimResults {
  mean: number;
  median: number;
  p10: number;
  p25: number;
  p75: number;
  p90: number;
  min: number;
  max: number;
  pctAbove3: number;
  pctBelow1: number;
}

export function runMonteCarlo(inputs: CalculatorInputs, N = 1000): { results: number[]; stats: SimResults } {
  const results: number[] = [];
  for (let i = 0; i < N; i++) {
    const churnNoise = inputs.churnRate * (0.7 + Math.random() * 0.6);
    const arpuNoise = inputs.arpu * (0.7 + Math.random() * 0.6);
    const custNoise = Math.max(1, Math.round(inputs.newCustomers * (0.7 + Math.random() * 0.6)));
    const simInputs = { ...inputs, churnRate: churnNoise, arpu: arpuNoise, newCustomers: custNoise };
    const m = computeMetrics(simInputs);
    results.push(m.ratio);
  }
  results.sort((a, b) => a - b);
  const stats: SimResults = {
    mean: results.reduce((s, v) => s + v, 0) / N,
    median: results[Math.floor(N / 2)]!,
    p10: results[Math.floor(N * 0.1)]!,
    p25: results[Math.floor(N * 0.25)]!,
    p75: results[Math.floor(N * 0.75)]!,
    p90: results[Math.floor(N * 0.9)]!,
    min: results[0]!,
    max: results[N - 1]!,
    pctAbove3: (results.filter((r) => r >= 3).length / N) * 100,
    pctBelow1: (results.filter((r) => r < 1).length / N) * 100,
  };
  return { results, stats };
}

export function getGrowthProjection(inputs: CalculatorInputs, months = 24) {
  const labels: string[] = [];
  const mrrData: number[] = [];
  const customersData: number[] = [];
  let customers = 0;
  for (let i = 1; i <= months; i++) {
    labels.push("M" + i);
    customers = customers * (1 - inputs.churnRate) + inputs.newCustomers;
    mrrData.push(customers * inputs.arpu);
    customersData.push(Math.round(customers));
  }
  return { labels, mrrData, customersData };
}

export function getBreakevenData(inputs: CalculatorInputs, totalAcqCost: number, months = 36) {
  const labels: string[] = [];
  const cumRevenueArr: number[] = [];
  const monthlyGP = inputs.arpu * inputs.grossMargin;
  let cumRev = 0;
  let breakevenMonth: number | null = null;
  for (let i = 1; i <= months; i++) {
    labels.push("M" + i);
    const survived = inputs.newCustomers * Math.pow(1 - inputs.churnRate, i - 1);
    cumRev += survived * monthlyGP;
    cumRevenueArr.push(cumRev);
    if (!breakevenMonth && cumRev >= totalAcqCost) breakevenMonth = i;
  }
  return { labels, cumRevenueArr, breakevenMonth };
}
