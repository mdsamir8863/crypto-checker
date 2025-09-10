export async function GET(req, { params }) {
  const id = params?.id;
  if (!id)
    return new Response(JSON.stringify({ error: "Missing coin id" }), { status: 400 });

  const apiUrl = `https://api.coingecko.com/api/v3/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`;

  try {
    const res = await fetch(apiUrl);
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return new Response(
        JSON.stringify({
          error: res.status === 429 ? "Rate limit exceeded" : "Upstream error",
          status: res.status,
          body: text,
        }),
        { status: res.status, headers: { "content-type": "application/json" } }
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
