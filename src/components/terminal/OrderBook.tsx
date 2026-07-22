import React from 'react';

export function OrderBook() {
  const asks = [
    { price: 64510.5, size: 2.1, total: 10.5 },
    { price: 64508.0, size: 1.4, total: 8.4 },
    { price: 64505.5, size: 3.0, total: 7.0 },
    { price: 64502.0, size: 0.5, total: 4.0 },
    { price: 64501.5, size: 3.5, total: 3.5 },
  ].reverse();

  const bids = [
    { price: 64500.0, size: 1.2, total: 1.2 },
    { price: 64498.5, size: 2.5, total: 3.7 },
    { price: 64495.0, size: 0.8, total: 4.5 },
    { price: 64490.5, size: 4.1, total: 8.6 },
    { price: 64488.0, size: 1.5, total: 10.1 },
  ];

  const maxTotal = 15;

  return (
    <div className="w-full h-full flex flex-col font-mono text-[11px] select-none">
      <div className="h-8 border-b border-border bg-bg-higher flex items-center px-3 font-sans text-xs font-semibold text-text-secondary uppercase">
        Order Book
      </div>
      <div className="flex px-3 py-1.5 text-text-muted border-b border-border">
        <span className="flex-1">Price</span>
        <span className="flex-1 text-right">Size</span>
        <span className="flex-1 text-right">Total</span>
      </div>
      
      <div className="flex-1 overflow-hidden flex flex-col">
        {/* Asks */}
        <div className="flex-1 flex flex-col justify-end">
          {asks.map((ask, i) => (
            <div key={i} className="flex px-3 py-[2px] hover:bg-bg-higher cursor-pointer relative group">
              <div className="absolute right-0 top-0 bottom-0 bg-trade-red/10 z-0" style={{ width: `${(ask.total / maxTotal) * 100}%` }} />
              <span className="flex-1 text-trade-red z-10">{ask.price.toFixed(1)}</span>
              <span className="flex-1 text-right text-text-primary z-10">{ask.size.toFixed(3)}</span>
              <span className="flex-1 text-right text-text-secondary z-10">{ask.total.toFixed(3)}</span>
            </div>
          ))}
        </div>

        {/* Mid Price */}
        <div className="flex items-center justify-between px-3 py-2 border-y border-border bg-bg-higher">
          <span className="text-sm font-bold text-trade-green">64500.5</span>
          <span className="text-xs text-text-muted flex items-center gap-1">Mark: <span className="text-text-primary">64500.0</span></span>
        </div>

        {/* Bids */}
        <div className="flex-1 flex flex-col justify-start">
          {bids.map((bid, i) => (
            <div key={i} className="flex px-3 py-[2px] hover:bg-bg-higher cursor-pointer relative group">
              <div className="absolute right-0 top-0 bottom-0 bg-trade-green/10 z-0" style={{ width: `${(bid.total / maxTotal) * 100}%` }} />
              <span className="flex-1 text-trade-green z-10">{bid.price.toFixed(1)}</span>
              <span className="flex-1 text-right text-text-primary z-10">{bid.size.toFixed(3)}</span>
              <span className="flex-1 text-right text-text-secondary z-10">{bid.total.toFixed(3)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
