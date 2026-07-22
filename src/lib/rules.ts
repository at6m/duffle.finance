export type DrawdownMode = 'STATIC' | 'TRAILING';

export interface PlanConfig {
  initialBalance: number;
  profitTargetPhase1?: number; // e.g., 0.08 for 8%
  profitTargetPhase2?: number; // e.g., 0.05 for 5%
  maxOverallDrawdown: number;  // e.g., 0.10 for 10%
  drawdownMode: DrawdownMode;
  maxDailyLoss: number;        // e.g., 0.05 for 5%
  minTradingDays: number;
  maxTradingDays?: number;
  consistencyRulePct?: number; // e.g., 0.30 for 30%
}

export interface AccountState {
  balance: number;
  equity: number;
  highWaterMark: number;
  startOfDayEquity: number;
  daysTraded: number;
  phase: 'PHASE_1' | 'PHASE_2' | 'FUNDED' | 'FAILED' | 'PASSED' | 'PAYOUT_ELIGIBLE' | 'BREACHED';
}

export interface RuleEvaluationResult {
  isBreached: boolean;
  breachReason?: string;
  isPassed: boolean;
  isPayoutEligible: boolean;
  updatedState: AccountState;
}

export function evaluateRiskRules(
  state: AccountState,
  plan: PlanConfig,
  dailyRealizedPnl: number[], // to check consistency rule
): RuleEvaluationResult {
  const result: RuleEvaluationResult = {
    isBreached: false,
    isPassed: false,
    isPayoutEligible: false,
    updatedState: { ...state }
  };

  if (state.equity > state.highWaterMark) {
    result.updatedState.highWaterMark = state.equity;
  }

  // 1. Check Overall Drawdown
  let drawdownThreshold = 0;
  if (plan.drawdownMode === 'STATIC') {
    drawdownThreshold = plan.initialBalance * (1 - plan.maxOverallDrawdown);
  } else if (plan.drawdownMode === 'TRAILING') {
    drawdownThreshold = result.updatedState.highWaterMark - (plan.initialBalance * plan.maxOverallDrawdown);
  }

  if (state.equity <= drawdownThreshold) {
    result.isBreached = true;
    result.breachReason = 'MAX_DRAWDOWN_BREACH';
    result.updatedState.phase = 'BREACHED';
    return result;
  }

  // 2. Check Daily Loss
  // Limit = 5% of INITIAL balance, subtracted from START OF DAY equity.
  const dailyLossThreshold = state.startOfDayEquity - (plan.initialBalance * plan.maxDailyLoss);
  
  if (state.equity <= dailyLossThreshold) {
    result.isBreached = true;
    result.breachReason = 'DAILY_LOSS_BREACH';
    result.updatedState.phase = 'BREACHED';
    return result;
  }

  // 3. Time limits
  if (plan.maxTradingDays && state.daysTraded > plan.maxTradingDays) {
    result.isBreached = true;
    result.breachReason = 'MAX_DAYS_EXCEEDED';
    result.updatedState.phase = 'FAILED';
    return result;
  }

  // 4. Profit Target & Minimum Days
  const isMinDaysMet = state.daysTraded >= plan.minTradingDays;
  let targetBalance = plan.initialBalance;

  if (state.phase === 'PHASE_1' && plan.profitTargetPhase1) {
    targetBalance = plan.initialBalance * (1 + plan.profitTargetPhase1);
    // Passing is checked against equity or balance? Usually balance because all positions must be closed.
    // Let's assume balance and equity are equal if no open positions. 
    // Usually prop firms require positions to be closed to pass, so we check balance.
    if (state.balance >= targetBalance && isMinDaysMet) {
      result.isPassed = true;
    }
  } else if (state.phase === 'PHASE_2' && plan.profitTargetPhase2) {
    targetBalance = plan.initialBalance * (1 + plan.profitTargetPhase2);
    if (state.balance >= targetBalance && isMinDaysMet) {
      result.isPassed = true;
    }
  } else if (state.phase === 'FUNDED') {
    if (isMinDaysMet && state.balance > plan.initialBalance) {
      let consistencyMet = true;
      if (plan.consistencyRulePct && dailyRealizedPnl.length > 0) {
        const totalProfit = state.balance - plan.initialBalance;
        const maxAllowedDailyProfit = totalProfit * plan.consistencyRulePct;
        for (const pnl of dailyRealizedPnl) {
          if (pnl > maxAllowedDailyProfit) {
            consistencyMet = false;
            break;
          }
        }
      }
      if (consistencyMet) {
        result.isPayoutEligible = true;
      }
    }
  }

  return result;
}
