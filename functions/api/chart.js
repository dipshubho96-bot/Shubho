// Cloudflare Pages Function: same-origin Yahoo Finance chart-data relay.
// This is an unofficial source. It may be delayed, rate-limited, or changed by Yahoo.
const ALLOWED_INTERVALS = new Set(["1d", "5m"]);
const ALLOWED_RANGES = new Set(["5d", "1mo", "6mo", "2y", "60d", "max"]);

export async function onRequestGet({ request }) {
  const input = new URL(request.url);
  const symbol = input.searchParams.get("symbol") || "";
  const interval = input.searchParams.get("interval") || "1d";
  const range = input.searchParams.get("range") || "1mo";

  if (!/^[A-Za-z0-9^._=-]{1,40}$/.test(symbol)) {
    return Response.json({ error: "Invalid symbol" }, { status: 400 });
  }
  if (!ALLOWED_INTERVALS.has(interval) || !ALLOWED_RANGES.has(range)) {
    return Response.json({ error: "Unsupported interval or range" }, { status: 400 });
  }

  const upstream = new URL(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}`
  );
  upstream.searchParams.set("interval", interval);
  upstream.searchParams.set("includePrePost", "false");

  if (range === "max") {
    upstream.searchParams.set("period1", "0");
    upstream.searchParams.set("period2", String(Math.floor(Date.now() / 1000) + 86400));
  } else {
    upstream.searchParams.set("range", range);
  }

  const ttl = interval === "5m" ? 15 : 60;
  try {
    const upstreamResponse = await fetch(upstream.toString(), {
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (compatible; MyCharts/1.0)"
      },
      cf: { cacheEverything: true, cacheTtl: ttl }
    });
    const body = await upstreamResponse.text();
    return new Response(body, {
      status: upstreamResponse.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": `public, max-age=0, s-maxage=${ttl}, stale-while-revalidate=30`,
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    return Response.json(
      { error: "Upstream market-data request failed", detail: String(error) },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
