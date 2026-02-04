export const PLAN_LIMITS = {
  free: { scenarios: 3, exportPdf: false },
  pro: { scenarios: 50, exportPdf: true },
} as const;

export type PlanId = keyof typeof PLAN_LIMITS;

export function getScenarioLimit(planId: string): number {
  return PLAN_LIMITS[planId as PlanId]?.scenarios ?? PLAN_LIMITS.free.scenarios;
}

export function canExportPdf(planId: string): boolean {
  return PLAN_LIMITS[planId as PlanId]?.exportPdf ?? false;
}
