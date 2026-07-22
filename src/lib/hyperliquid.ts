export interface HyperliquidMetaAndAssetCtxs {
  universe: {
    name: string;
    szDecimals: number;
    maxLeverage: number;
    onlyIsolated?: boolean;
  }[];
  // There are other properties, but universe is main one for info
}

export async function fetchInstruments() {
  const res = await fetch("https://api.hyperliquid.xyz/info", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "metaAndAssetCtxs" }),
  });
  if (!res.ok) throw new Error("Failed to fetch hyperliquid instruments");
  const data = await res.json();
  const meta = data[0]; // meta is the first element
  return meta.universe.map((asset: any) => ({
    symbol: asset.name,
    maxLeverage: asset.maxLeverage,
    szDecimals: asset.szDecimals,
  }));
}

// Asset classes mapping per rules
export function determineAssetClass(symbol: string): string {
  // Simple heuristic or hardcoded list mapping
  const cryptoPerps = ["BTC", "ETH", "SOL", "AVAX", "DOGE", "ARB", "OP", "SUI", "APT", "INJ", "TIA"]; // Add more
  if (cryptoPerps.includes(symbol)) return "CRYPTO";
  // Hyperliquid currently focuses heavily on Crypto perps. 
  // Let's default to CRYPTO if not explicitly recognized in this mock.
  return "CRYPTO";
}

export function getPlatformMaxLeverage(assetClass: string): number {
  switch (assetClass) {
    case "CRYPTO": return 5;
    case "EQUITIES": return 4;
    case "COMMODITIES": return 8;
    case "INDICES": return 10;
    case "FOREX": return 13;
    default: return 5;
  }
}
