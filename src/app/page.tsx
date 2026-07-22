import Link from "next/link";
import { Button } from "@/components/ui/core";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-bg-base overflow-hidden">
      <header className="flex h-16 items-center justify-between px-8 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-accent rounded-sm"></div>
          <span className="text-xl font-bold tracking-tight">Duffle.</span>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-text-secondary">
          <Link href="#plans" className="hover:text-text-primary">Plans</Link>
          <Link href="#rules" className="hover:text-text-primary">Rules</Link>
          <Link href="#platform" className="hover:text-text-primary">Platform</Link>
          <Link href="#faq" className="hover:text-text-primary">FAQ</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/terminal">
            <Button variant="ghost">Log In</Button>
          </Link>
          <Link href="/terminal">
            <Button>Get Funded</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <h1 className="text-5xl font-extrabold tracking-tight mb-6 text-text-primary max-w-3xl">
          Trade up to <span className="text-accent font-mono">$1,000,000</span> of our capital. Keep up to 90% of the profits.
        </h1>
        <p className="text-xl text-text-secondary max-w-2xl mb-10">
          The proprietary trading firm built by traders, for traders. Institutional-grade platform, live Hyperliquid market data, and instant payouts.
        </p>
        <div className="flex gap-4">
          <Link href="/terminal">
            <Button size="default" className="text-lg px-8 py-6">Start Challenge</Button>
          </Link>
          <Link href="/terminal">
            <Button variant="secondary" size="default" className="text-lg px-8 py-6">View Terminal</Button>
          </Link>
        </div>

        <div className="mt-20 border border-border bg-bg-elevated rounded-xl p-8 max-w-4xl w-full text-left flex gap-8">
          <div className="flex-1">
            <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-2">Phase 1 Evaluation</h3>
            <div className="flex flex-col gap-4">
              <div className="flex justify-between items-end border-b border-border pb-2">
                <span className="text-text-secondary">Profit Target</span>
                <span className="text-lg font-mono font-bold text-trade-green">8%</span>
              </div>
              <div className="flex justify-between items-end border-b border-border pb-2">
                <span className="text-text-secondary">Max Daily Loss</span>
                <span className="text-lg font-mono font-bold text-trade-red">5%</span>
              </div>
              <div className="flex justify-between items-end border-b border-border pb-2">
                <span className="text-text-secondary">Max Overall Drawdown</span>
                <span className="text-lg font-mono font-bold text-trade-red">10%</span>
              </div>
              <div className="flex justify-between items-end pb-2">
                <span className="text-text-secondary">Minimum Trading Days</span>
                <span className="text-lg font-mono font-bold text-text-primary">5 Days</span>
              </div>
            </div>
          </div>
          <div className="w-px bg-border hidden md:block"></div>
          <div className="flex-1 flex flex-col justify-center items-center">
            <div className="text-sm text-text-muted uppercase tracking-wider mb-2">Refundable Fee</div>
            <div className="text-5xl font-mono font-extrabold mb-4">$499</div>
            <Link href="/terminal" className="w-full">
              <Button className="w-full">Select $100k Plan</Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
