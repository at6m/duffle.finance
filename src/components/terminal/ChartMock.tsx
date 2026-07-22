import React from 'react';

export function ChartMock() {
  return (
    <div className="w-full h-full flex flex-col">
      <div className="h-10 border-b border-border bg-bg-higher flex items-center px-4 gap-4">
        <h2 className="text-sm font-bold text-text-primary">BTC-PERP</h2>
        <div className="flex gap-2">
          {['1m', '5m', '15m', '1h', '4h', '1D'].map(tf => (
            <button key={tf} className="text-xs font-medium text-text-secondary hover:text-text-primary px-1">
              {tf}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 bg-[#0B0E11] relative flex items-center justify-center overflow-hidden">
        {/* Placeholder for real Lightweight Charts */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(#1E232B 1px, transparent 1px), linear-gradient(90deg, #1E232B 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        <span className="text-text-muted text-sm font-mono z-10">Chart rendering (Hyperliquid candles)</span>
        
        {/* Fake candle stick for visual effect */}
        <div className="absolute top-1/2 left-1/2 w-1.5 h-32 bg-trade-green/80 -mt-16 rounded-sm"></div>
        <div className="absolute top-1/2 left-1/2 w-0.5 h-48 bg-trade-green/50 ml-[2px] -mt-24"></div>
      </div>
    </div>
  );
}
