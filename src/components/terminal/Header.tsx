import React from 'react';

export function RiskGauge({ equity, balance, startOfDayEquity, maxDrawdownMode, maxDrawdownLimit, maxDailyLossLimit, daysRemaining, phase, profitTarget }: any) {
  // Mock calculations for the gauge
  const initialBalance = 100000;
  
  // Overall Drawdown
  const overallDrawdownThreshold = maxDrawdownMode === 'STATIC' 
    ? initialBalance * (1 - maxDrawdownLimit)
    : 100000; // Simplified for UI placeholder
  const overallBuffer = equity - overallDrawdownThreshold;
  const overallPct = Math.max(0, Math.min(100, (overallBuffer / (initialBalance * maxDrawdownLimit)) * 100));

  // Daily Loss
  const dailyLossThreshold = startOfDayEquity - (initialBalance * maxDailyLossLimit);
  const dailyBuffer = equity - dailyLossThreshold;
  const dailyPct = Math.max(0, Math.min(100, (dailyBuffer / (initialBalance * maxDailyLossLimit)) * 100));

  // Formatting
  const formatCur = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-bg-elevated px-4 shrink-0">
      <div className="flex items-center gap-6">
        <div className="flex flex-col">
          <span className="text-[10px] font-semibold tracking-wider text-text-muted uppercase">Duffle / {phase.replace('_', ' ')}</span>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-bold font-mono tracking-tight tabular-nums">{formatCur(equity)}</span>
            <span className={`text-xs font-mono font-medium ${equity >= balance ? 'text-trade-green' : 'text-trade-red'}`}>
              {equity >= balance ? '+' : ''}{formatCur(equity - balance)}
            </span>
          </div>
        </div>

        <div className="h-8 w-px bg-border mx-2" />

        {/* The Signature Risk Gauge: Horizontal Multi-Threshold Meter */}
        <div className="flex flex-col gap-1.5 w-64">
          <div className="flex justify-between text-[10px] font-medium text-text-secondary uppercase">
            <span>Daily Loss Limit</span>
            <span className="font-mono">{formatCur(dailyLossThreshold)}</span>
          </div>
          <div className="relative h-1.5 w-full bg-border rounded-full overflow-hidden">
            <div 
              className={`absolute top-0 left-0 h-full rounded-full transition-all duration-300 ${dailyPct > 20 ? 'bg-accent' : 'bg-trade-red'}`} 
              style={{ width: `${dailyPct}%` }} 
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5 w-64 ml-4">
          <div className="flex justify-between text-[10px] font-medium text-text-secondary uppercase">
            <span>Max Drawdown ({maxDrawdownMode})</span>
            <span className="font-mono">{formatCur(overallDrawdownThreshold)}</span>
          </div>
          <div className="relative h-1.5 w-full bg-border rounded-full overflow-hidden">
            <div 
              className={`absolute top-0 left-0 h-full rounded-full transition-all duration-300 ${overallPct > 20 ? 'bg-text-primary' : 'bg-trade-red'}`} 
              style={{ width: `${overallPct}%` }} 
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-medium text-text-muted uppercase">Days Remaining</span>
          <span className="text-sm font-mono font-bold tabular-nums text-text-primary">{daysRemaining}</span>
        </div>
        {profitTarget && (
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-medium text-text-muted uppercase">Profit Target</span>
            <span className="text-sm font-mono font-bold tabular-nums text-trade-green">{formatCur(initialBalance * (1 + profitTarget))}</span>
          </div>
        )}
      </div>
    </header>
  );
}
