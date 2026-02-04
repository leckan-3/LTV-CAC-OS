import { z } from "zod";

export const scenarioInputsSchema = z.object({
  marketingSpend: z.number(),
  salesCost: z.number(),
  onboardingCost: z.number(),
  newCustomers: z.number(),
  arpu: z.number(),
  churnRate: z.number(),
  grossMargin: z.number(),
  industry: z.string(),
});

export type ScenarioInputsJson = z.infer<typeof scenarioInputsSchema>;
