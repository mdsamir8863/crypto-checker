export async function GET(req) {
  const url = new URL(req.url);
  const currency = url.searchParams.get("vs_currency") ?? "usd";
  const perPage = url.searchParams.get("per_page") ?? 20;
  const page = url.searchParams.get("page") ?? 1;

  const apiUrl = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=${perPage}&page=${page}&sparkline=false`;

  try {
    const res = await fetch(apiUrl);

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      const status = res.status === 429 ? 429 : 502; // handle rate limit
      return new Response(
        JSON.stringify({
          error: res.status === 429 ? "Rate limit exceeded" : "Upstream error",
          status: res.status,
          body: text,
        }),
        { status, headers: { "content-type": "application/json" } }
      );
    }

    const data = await res.json();
    return new Response(JSON.stringify(data), { status: 200, headers: { "content-type": "application/json" } });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err?.message ?? "Unknown error" }),
      { status: 500, headers: { "content-type": "application/json" } }
    );
  }
}
