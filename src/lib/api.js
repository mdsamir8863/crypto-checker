/**
 * Fetch top coins from CoinGecko
 * @param {number} perPage - number of coins (default: 20)
 * @param {number} page - page number (default: 1)
 * @returns {Promise<Array>}
 */
export async function fetchTopCoins(perPage = 20, page = 1) {
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${perPage}&page=${page}&sparkline=false`,
      {
        // avoid caching in production
        next: { revalidate: 60 }, 
      }
    );

    if (!res.ok) {
      throw new Error(`Failed to fetch coins: ${res.statusText}`);
    }

    return res.json();
  } catch (error) {
    console.error("Error fetching coins:", error);
    return [];
  }
}
