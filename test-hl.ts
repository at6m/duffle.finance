import WebSocket from "ws";
import { fetchInstruments, determineAssetClass, getPlatformMaxLeverage } from "./src/lib/hyperliquid.js";

async function run() {
  const instruments = await fetchInstruments();
  console.log("Found", instruments.length, "instruments.");
  
  const ws = new WebSocket("wss://api.hyperliquid.xyz/ws");
  
  ws.on("open", () => {
    console.log("Connected to Hyperliquid WS");
    ws.send(JSON.stringify({ method: "subscribe", subscription: { type: "l2Book", coin: "BTC" } }));
  });
  
  ws.on("message", (data) => {
    const msg = JSON.parse(data.toString());
    if (msg.channel === "l2Book") {
      console.log("BTC L2 Book Update:", msg.data.levels[0][0].px, msg.data.levels[1][0].px);
      ws.close();
    }
  });
}

run().catch(console.error);
