'use client';
import React, { useState } from 'react';
import { Button, Input, Card } from '@/components/ui/core';

export function OrderTicket() {
  const [orderType, setOrderType] = useState('Market');
  const [leverage, setLeverage] = useState(5);

  return (
    <div className="w-full p-4 flex flex-col gap-4">
      <div className="flex gap-1 bg-bg-higher p-1 rounded-md">
        {['Market', 'Limit', 'Stop'].map(type => (
          <button 
            key={type}
            onClick={() => setOrderType(type)}
            className={`flex-1 text-xs font-semibold py-1.5 rounded-sm transition-colors ${orderType === type ? 'bg-bg-elevated text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'}`}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {orderType !== 'Market' && (
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-text-secondary">Price</label>
            <div className="relative">
              <Input type="number" placeholder="0.00" />
              <span className="absolute right-3 top-2 text-xs font-medium text-text-muted">USD</span>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-text-secondary">Size</label>
          <div className="relative">
            <Input type="number" placeholder="0.00" />
            <span className="absolute right-3 top-2 text-xs font-medium text-text-muted">BTC</span>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex justify-between items-center">
            <label className="text-xs font-medium text-text-secondary">Leverage</label>
            <span className="text-xs font-mono font-medium">{leverage}x</span>
          </div>
          <input 
            type="range" 
            min="1" max="5" 
            value={leverage} 
            onChange={e => setLeverage(Number(e.target.value))}
            className="w-full accent-accent" 
          />
          <span className="text-[10px] text-text-muted">Crypto is capped at 5x on this account</span>
        </div>

        <div className="pt-2 flex flex-col gap-2">
          <div className="flex justify-between text-xs">
            <span className="text-text-secondary">Required Margin</span>
            <span className="font-mono text-text-primary">~ $12,900.00</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-text-secondary">Est. Liquidation</span>
            <span className="font-mono text-trade-red">~ $51,600.00</span>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Button variant="buy" className="flex-1 text-sm font-bold">Buy / Long</Button>
          <Button variant="sell" className="flex-1 text-sm font-bold">Sell / Short</Button>
        </div>
      </div>
    </div>
  );
}
