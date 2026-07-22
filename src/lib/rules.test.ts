import { describe, it, expect } from 'vitest';
import { evaluateRiskRules, PlanConfig, AccountState } from './rules';

describe('Rules Engine', () => {
  const basePlan: PlanConfig = {
    initialBalance: 100000,
    profitTargetPhase1: 0.08,
    profitTargetPhase2: 0.05,
    maxOverallDrawdown: 0.10,
    drawdownMode: 'STATIC',
    maxDailyLoss: 0.05,
    minTradingDays: 5,
    consistencyRulePct: 0.30,
  };

  const baseState: AccountState = {
    balance: 100000,
    equity: 100000,
    highWaterMark: 100000,
    startOfDayEquity: 100000,
    daysTraded: 1,
    phase: 'PHASE_1',
  };

  it('should pass phase 1 when profit target and min days are met', () => {
    const state = { ...baseState, balance: 108500, equity: 108500, daysTraded: 5 };
    const result = evaluateRiskRules(state, basePlan, []);
    expect(result.isPassed).toBe(true);
    expect(result.isBreached).toBe(false);
  });

  it('should not pass if min days are not met', () => {
    const state = { ...baseState, balance: 108500, equity: 108500, daysTraded: 4 };
    const result = evaluateRiskRules(state, basePlan, []);
    expect(result.isPassed).toBe(false);
  });

  it('should breach on static max drawdown', () => {
    // Max drawdown is 10% of 100k = 10k. Threshold = 90k.
    const state = { ...baseState, equity: 89999, balance: 89999 };
    const result = evaluateRiskRules(state, basePlan, []);
    expect(result.isBreached).toBe(true);
    expect(result.breachReason).toBe('MAX_DRAWDOWN_BREACH');
    expect(result.updatedState.phase).toBe('BREACHED');
  });

  it('should breach on daily loss', () => {
    // Start of day equity is 105k. Max daily loss is 5% of 100k = 5k. Threshold = 100k.
    const state = { ...baseState, startOfDayEquity: 105000, equity: 99999 };
    const result = evaluateRiskRules(state, basePlan, []);
    expect(result.isBreached).toBe(true);
    expect(result.breachReason).toBe('DAILY_LOSS_BREACH');
  });

  it('should enforce trailing drawdown correctly', () => {
    const trailingPlan = { ...basePlan, drawdownMode: 'TRAILING' as const };
    // Peak equity = 110k. Drawdown is 10% of 100k = 10k. Threshold = 100k.
    const state = { ...baseState, highWaterMark: 110000, equity: 99999 };
    const result = evaluateRiskRules(state, trailingPlan, []);
    expect(result.isBreached).toBe(true);
    expect(result.breachReason).toBe('MAX_DRAWDOWN_BREACH');
  });

  it('should evaluate payout eligibility with consistency rule', () => {
    const plan = { ...basePlan };
    // Total profit = 10000. 30% consistency = 3000 max per day.
    const state = { ...baseState, phase: 'FUNDED' as const, balance: 110000, equity: 110000, daysTraded: 10 };
    
    // Day profits: 4000 (breaches consistency)
    const resultFail = evaluateRiskRules(state, plan, [4000, 2000, 2000, 2000]);
    expect(resultFail.isPayoutEligible).toBe(false);

    // Day profits: 3000 (meets consistency)
    const resultPass = evaluateRiskRules(state, plan, [3000, 3000, 2000, 2000]);
    expect(resultPass.isPayoutEligible).toBe(true);
  });
});
