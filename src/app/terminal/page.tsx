import { RiskGauge } from "@/components/terminal/Header";
import { OrderTicket } from "@/components/terminal/OrderTicket";
import { OrderBook } from "@/components/terminal/OrderBook";
import { PositionsPanel } from "@/components/terminal/PositionsPanel";
import { ChartMock } from "@/components/terminal/ChartMock";

export default function TerminalPage() {
  return (
    <div className="flex flex-col h-screen w-screen bg-bg-base overflow-hidden">
      <RiskGauge 
        equity={102450.50} 
        balance={100000} 
        startOfDayEquity={101000} 
        maxDrawdownMode="STATIC" 
        maxDrawdownLimit={0.10} 
        maxDailyLossLimit={0.05} 
        daysRemaining={24} 
        phase="PHASE_1" 
        profitTarget={0.08} 
      />
      
      <main className="flex-1 flex overflow-hidden p-1 gap-1">
        {/* Left Col - Watchlist */}
        <aside className="w-64 flex flex-col gap-1 border border-border bg-bg-elevated rounded-sm overflow-hidden hidden xl:flex">
          <div className="h-8 border-b border-border bg-bg-higher flex items-center px-3 text-xs font-semibold text-text-secondary uppercase">
            Watchlist
          </div>
          <div className="flex-1 p-2 overflow-y-auto">
            {/* Mock Watchlist Items */}
            {['BTC-PERP', 'ETH-PERP', 'SOL-PERP', 'EUR-USD'].map(sym => (
              <div key={sym} className="flex justify-between items-center py-2 px-2 hover:bg-bg-higher rounded cursor-pointer group">
                <span className="text-sm font-medium">{sym}</span>
                <span className="text-sm font-mono text-trade-green tabular-nums">+{Math.random().toFixed(2)}%</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Center Col - Chart & Positions */}
        <section className="flex-1 flex flex-col gap-1 overflow-hidden min-w-0">
          <div className="flex-1 border border-border bg-bg-elevated rounded-sm overflow-hidden relative">
            <ChartMock />
          </div>
          <div className="h-64 border border-border bg-bg-elevated rounded-sm overflow-hidden flex flex-col shrink-0">
            <PositionsPanel />
          </div>
        </section>

        {/* Right Col - Orderbook & Ticket */}
        <aside className="w-80 flex flex-col gap-1 shrink-0">
          <div className="flex-1 border border-border bg-bg-elevated rounded-sm overflow-hidden flex flex-col">
            <OrderBook />
          </div>
          <div className="shrink-0 border border-border bg-bg-elevated rounded-sm overflow-hidden">
            <OrderTicket />
          </div>
        </aside>
      </main>
    </div>
  );
}
