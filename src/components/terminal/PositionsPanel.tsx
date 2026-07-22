import React from 'react';
import { Badge } from '@/components/ui/core';

export function PositionsPanel() {
  const positions = [
    { id: 1, symbol: 'BTC-PERP', side: 'LONG', size: 1.5, entry: 64200.5, mark: 64500.0, lev: 5, upnl: 449.25, upnlPct: 4.67, liq: 52000.0 }
  ];

  const formatPrice = (val: number) => val.toFixed(1);
  const formatCur = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="h-9 border-b border-border bg-bg-higher flex items-center px-2 gap-4">
        <button className="text-xs font-semibold text-text-primary px-2 border-b-2 border-accent h-full">Positions (1)</button>
        <button className="text-xs font-medium text-text-secondary px-2 hover:text-text-primary h-full">Open Orders (0)</button>
        <button className="text-xs font-medium text-text-secondary px-2 hover:text-text-primary h-full">History</button>
      </div>
      <div className="flex-1 overflow-auto bg-bg-base">
        <table className="w-full text-sm text-left">
          <thead className="text-[11px] uppercase text-text-secondary sticky top-0 bg-bg-base border-b border-border">
            <tr>
              <th className="px-4 py-2 font-medium">Symbol</th>
              <th className="px-4 py-2 font-medium">Size</th>
              <th className="px-4 py-2 font-medium text-right">Entry Price</th>
              <th className="px-4 py-2 font-medium text-right">Mark Price</th>
              <th className="px-4 py-2 font-medium text-right">Liq. Price</th>
              <th className="px-4 py-2 font-medium text-right">uPnL</th>
              <th className="px-4 py-2 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {positions.map(p => (
              <tr key={p.id} className="border-b border-border hover:bg-bg-elevated group">
                <td className="px-4 py-1.5 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-text-primary">{p.symbol}</span>
                    <Badge variant={p.side === 'LONG' ? 'green' : 'red'}>{p.side} {p.lev}x</Badge>
                  </div>
                </td>
                <td className="px-4 py-1.5 font-mono">{p.size}</td>
                <td className="px-4 py-1.5 font-mono text-right">{formatPrice(p.entry)}</td>
                <td className="px-4 py-1.5 font-mono text-right">{formatPrice(p.mark)}</td>
                <td className="px-4 py-1.5 font-mono text-right text-trade-red/80">{formatPrice(p.liq)}</td>
                <td className={`px-4 py-1.5 font-mono text-right ${p.upnl >= 0 ? 'text-trade-green' : 'text-trade-red'}`}>
                  {p.upnl >= 0 ? '+' : ''}{formatCur(p.upnl)} ({p.upnlPct}%)
                </td>
                <td className="px-4 py-1.5 text-right">
                  <button className="text-xs px-2 py-1 rounded bg-bg-higher text-text-primary hover:bg-border transition-colors">
                    Close
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
