// Same-origin Yahoo Finance symbol search relay for the My Charts stock picker.
// Unofficial upstream: availability, completeness and freshness are not guaranteed.
export async function onRequestGet({ request }) {
  const input = new URL(request.url);
  const q = (input.searchParams.get("q") || "").trim().slice(0, 80);
  if (q.length < 1) return Response.json({ quotes: [] }, { status: 200 });

  const upstream = new URL("https://query1.finance.yahoo.com/v1/finance/search");
  upstream.searchParams.set("q", q);
  upstream.searchParams.set("quotesCount", "10");
  upstream.searchParams.set("newsCount", "0");
  try {
    const response = await fetch(upstream.toString(), {
      headers: {
        "Accept": "application/json",
        "User-Agent": "Mozilla/5.0 (compatible; MyCharts/1.0)"
      },
      cf: { cacheEverything: true, cacheTtl: 300 }
    });
    const body = await response.text();
    return new Response(body, {
      status: response.status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=60",
        "X-Content-Type-Options": "nosniff"
      }
    });
  } catch (error) {
    return Response.json(
      { error: "Symbol search service unavailable", detail: String(error) },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
