import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const coinsApi = createApi({
  reducerPath: "coinsApi",
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }), // Calls your Next.js API routes
  endpoints: (builder) => ({
    // Fetch top coins with pagination and selected currency
    getCoins: builder.query({
      query: ({ currency = "usd", perPage = 20, page = 1 }) =>
        `coins/markets?vs_currency=${currency}&order=market_cap_desc&per_page=${perPage}&page=${page}&sparkline=false`,
    }),

    // Fetch coin details by id
    getCoinById: builder.query({
      query: ({ id }) => `/coins/${id}`,
    }),

    // Fetch coin market chart (price, market cap, volume) with dynamic currency
    getCoinMarketChart: builder.query({
      query: ({ id, days = 7, currency = "usd" }) =>
        `/coins/${id}/market_chart?vs_currency=${currency}&days=${days}&interval=daily`,
    }),

    // Optional: historical data for coin (can be used for charts)
    getCoinHistory: builder.query({
      query: ({ id, days = 7, currency = "usd" }) =>
        `/coins/${id}/market_chart?vs_currency=${currency}&days=${days}&interval=daily`,
    }),
  }),
});

// Export hooks for your components
export const {
  useGetCoinsQuery,
  useGetCoinByIdQuery,
  useGetCoinMarketChartQuery,
  useGetCoinHistoryQuery,
} = coinsApi;
