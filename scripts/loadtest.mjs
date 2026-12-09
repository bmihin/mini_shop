#!/usr/bin/env node
// Minimal load test (no dependencies): node scripts/loadtest.mjs [url] [concurrency] [seconds]
// Prints throughput, latency percentiles and error counts.
const [url = "http://localhost:3000/", concurrency = "20", seconds = "15"] = process.argv.slice(2);
const deadline = Date.now() + Number(seconds) * 1000;
const latencies = [];
let errors = 0;

async function worker() {
  while (Date.now() < deadline) {
    const start = performance.now();
    try {
      const response = await fetch(url, { headers: { Accept: "application/json, text/html" } });
      await response.arrayBuffer();
      if (!response.ok) errors++;
    } catch {
      errors++;
    }
    latencies.push(performance.now() - start);
  }
}

const started = performance.now();
await Promise.all(Array.from({ length: Number(concurrency) }, worker));
const elapsed = (performance.now() - started) / 1000;

latencies.sort((a, b) => a - b);
const pct = (p) => latencies[Math.min(latencies.length - 1, Math.floor(latencies.length * p))].toFixed(1);
console.log(`URL           ${url}`);
console.log(`Concurrency   ${concurrency}   Duration ${elapsed.toFixed(1)}s`);
console.log(`Requests      ${latencies.length}   Errors ${errors}`);
console.log(`Throughput    ${(latencies.length / elapsed).toFixed(1)} req/s`);
console.log(`Latency ms    p50 ${pct(0.5)}   p95 ${pct(0.95)}   p99 ${pct(0.99)}   max ${latencies[latencies.length - 1].toFixed(1)}`);
