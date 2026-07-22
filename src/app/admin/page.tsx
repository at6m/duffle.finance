import React from 'react';
import { Badge, Button } from '@/components/ui/core';

export default function AdminPage() {
  const riskQueue = [
    { account: 'CHAL-8921', user: 'alice@example.com', equity: 95100, limit: 95000, type: 'DAILY_LOSS', pct: 98 },
    { account: 'CHAL-4412', user: 'bob@example.com', equity: 90200, limit: 90000, type: 'MAX_DRAWDOWN', pct: 95 },
  ];

  const payoutQueue = [
    { id: 'PAY-112', user: 'charlie@example.com', amount: 4500, status: 'PENDING_REVIEW' },
  ];

  return (
    <div className="flex h-screen bg-bg-base overflow-hidden">
      <aside className="w-64 border-r border-border bg-bg-elevated flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border font-bold text-lg">
          Duffle <span className="text-accent ml-2">Admin</span>
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-2">
          <button className="text-left px-4 py-2 rounded-md bg-bg-higher text-text-primary font-medium">Risk Queue</button>
          <button className="text-left px-4 py-2 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-higher font-medium">Payouts</button>
          <button className="text-left px-4 py-2 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-higher font-medium">Users & KYC</button>
          <button className="text-left px-4 py-2 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-higher font-medium">Plan Config</button>
          <button className="text-left px-4 py-2 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-higher font-medium">Audit Log</button>
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto p-8">
        <h1 className="text-2xl font-bold mb-8">Risk Queue</h1>
        
        <div className="bg-bg-elevated border border-border rounded-lg p-6 mb-8">
          <h2 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-4">Approaching Breach Thresholds</h2>
          <table className="w-full text-sm text-left">
            <thead className="text-[11px] uppercase text-text-secondary border-b border-border">
              <tr>
                <th className="py-2 font-medium">Account</th>
                <th className="py-2 font-medium">User</th>
                <th className="py-2 font-medium">Risk Type</th>
                <th className="py-2 font-medium text-right">Current Equity</th>
                <th className="py-2 font-medium text-right">Threshold</th>
                <th className="py-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {riskQueue.map(item => (
                <tr key={item.account} className="border-b border-border hover:bg-bg-higher">
                  <td className="py-3 font-mono font-bold text-text-primary">{item.account}</td>
                  <td className="py-3">{item.user}</td>
                  <td className="py-3"><Badge variant="red">{item.type}</Badge></td>
                  <td className="py-3 font-mono text-right">${item.equity.toLocaleString()}</td>
                  <td className="py-3 font-mono text-right text-trade-red">${item.limit.toLocaleString()}</td>
                  <td className="py-3 text-right">
                    <Button variant="danger" size="sm">Flatten</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h1 className="text-2xl font-bold mb-8 mt-12">Payout Review</h1>
        <div className="bg-bg-elevated border border-border rounded-lg p-6">
          <table className="w-full text-sm text-left">
            <thead className="text-[11px] uppercase text-text-secondary border-b border-border">
              <tr>
                <th className="py-2 font-medium">Request ID</th>
                <th className="py-2 font-medium">User</th>
                <th className="py-2 font-medium text-right">Amount</th>
                <th className="py-2 font-medium">Status</th>
                <th className="py-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payoutQueue.map(item => (
                <tr key={item.id} className="border-b border-border hover:bg-bg-higher">
                  <td className="py-3 font-mono font-bold text-text-primary">{item.id}</td>
                  <td className="py-3">{item.user}</td>
                  <td className="py-3 font-mono text-right text-trade-green">${item.amount.toLocaleString()}</td>
                  <td className="py-3"><Badge variant="secondary">{item.status}</Badge></td>
                  <td className="py-3 text-right flex gap-2 justify-end">
                    <Button variant="primary" size="sm">Approve</Button>
                    <Button variant="secondary" size="sm">Reject</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
