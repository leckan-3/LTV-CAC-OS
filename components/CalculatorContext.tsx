"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { CalculatorInputs, Metrics, SimResults } from "@/lib/calc";
import {
  DEFAULT_INPUTS,
  computeMetrics,
  normalizeInputs,
  runMonteCarlo,
  getRecommendations,
  type Recommendation,
} from "@/lib/calc";

interface CalculatorState {
  inputs: CalculatorInputs;
  metrics: Metrics | null;
  simResults: SimResults | null;
  simResultsRaw: number[];
  recommendations: Recommendation[];
}

interface CalculatorContextValue extends CalculatorState {
  setInputs: (inputs: Partial<CalculatorInputs>) => void;
  setInputsFull: (inputs: CalculatorInputs) => void;
  loadAndCalculate: (inputs: CalculatorInputs) => void;
  calculate: () => void;
  loadExample: () => void;
  resetInputs: () => void;
}

const defaultState: CalculatorState = {
  inputs: DEFAULT_INPUTS,
  metrics: null,
  simResults: null,
  simResultsRaw: [],
  recommendations: [],
};

const CalculatorContext = createContext<CalculatorContextValue | null>(null);

export function CalculatorProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CalculatorState>(defaultState);

  const setInputs = useCallback((partial: Partial<CalculatorInputs>) => {
    setState((prev) => ({
      ...prev,
      inputs: { ...prev.inputs, ...partial },
    }));
  }, []);

  const setInputsFull = useCallback((inputs: CalculatorInputs) => {
    setState((prev) => ({ ...prev, inputs }));
  }, []);

  const loadAndCalculate = useCallback((inputs: CalculatorInputs) => {
    const normalized = normalizeInputs(inputs);
    const metrics = computeMetrics(normalized);
    const { results, stats } = runMonteCarlo(normalized);
    const recommendations = getRecommendations(
      metrics,
      normalized,
      stats.pctBelow1,
      stats.pctAbove3
    );
    setState({
      inputs: normalized,
      metrics,
      simResults: stats,
      simResultsRaw: results,
      recommendations,
    });
  }, []);

  const calculate = useCallback(() => {
    setState((prev) => {
      const normalized = normalizeInputs(prev.inputs);
      const metrics = computeMetrics(normalized);
      const { results, stats } = runMonteCarlo(normalized);
      const recommendations = getRecommendations(
        metrics,
        normalized,
        stats.pctBelow1,
        stats.pctAbove3
      );
      return {
        inputs: normalized,
        metrics,
        simResults: stats,
        simResultsRaw: results,
        recommendations,
      };
    });
  }, []);

  const loadExample = useCallback(() => {
    const example: CalculatorInputs = {
      marketingSpend: 50000,
      salesCost: 30000,
      onboardingCost: 500,
      newCustomers: 80,
      arpu: 250,
      churnRate: 0.025,
      grossMargin: 0.8,
      industry: "saas",
    };
    const metrics = computeMetrics(example);
    const { results, stats } = runMonteCarlo(example);
    const recommendations = getRecommendations(
      metrics,
      example,
      stats.pctBelow1,
      stats.pctAbove3
    );
    setState({
      inputs: example,
      metrics,
      simResults: stats,
      simResultsRaw: results,
      recommendations,
    });
  }, []);

  const resetInputs = useCallback(() => {
    const metrics = computeMetrics(DEFAULT_INPUTS);
    const { results, stats } = runMonteCarlo(DEFAULT_INPUTS);
    const recommendations = getRecommendations(
      metrics,
      DEFAULT_INPUTS,
      stats.pctBelow1,
      stats.pctAbove3
    );
    setState({
      inputs: DEFAULT_INPUTS,
      metrics,
      simResults: stats,
      simResultsRaw: results,
      recommendations,
    });
  }, []);

  const value = useMemo<CalculatorContextValue>(
    () => ({
      ...state,
      setInputs,
      setInputsFull,
      loadAndCalculate,
      calculate,
      loadExample,
      resetInputs,
    }),
    [state, setInputs, setInputsFull, loadAndCalculate, calculate, loadExample, resetInputs]
  );

  return (
    <CalculatorContext.Provider value={value}>
      {children}
    </CalculatorContext.Provider>
  );
}

export function useCalculator() {
  const ctx = useContext(CalculatorContext);
  if (!ctx) throw new Error("useCalculator must be used within CalculatorProvider");
  return ctx;
}
