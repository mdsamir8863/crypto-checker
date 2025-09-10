"use client";

import { useSelector } from "react-redux";
import { useGetCoinsQuery } from "@/store/slices/coinsApiSlice";
import { useState, useMemo, useEffect } from "react";
import SearchBar from "./SearchBar";
import Link from "next/link";

export default function TopCoins() {
  const currency = useSelector((state) => state.currency.code);

  // Pagination
  const [page, setPage] = useState(1);
  const perPage = 20;
  const maxPages = 5; // CoinGecko free API limit

  // Fetch coins
  const { data, error, isLoading, refetch } = useGetCoinsQuery({
    currency,
    perPage,
    page,
  });
  console.debug("Coins data:", data);

  // Ensure coins is always an array
  const coins = Array.isArray(data) ? data : [];

  // Search & sorting state
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");

  // 🔹 Search filter
  const filteredCoins = useMemo(() => {
    return coins.filter(
      (coin) =>
        coin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        coin.symbol.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [coins, searchQuery]);

  // 🔹 Sorting
  const sortedCoins = useMemo(() => {
    if (!sortField) return filteredCoins;
    return [...filteredCoins].sort((a, b) => {
      let fieldA, fieldB;
      switch (sortField) {
        case "price":
          fieldA = a.current_price ?? 0;
          fieldB = b.current_price ?? 0;
          break;
        case "market_cap":
          fieldA = a.market_cap ?? 0;
          fieldB = b.market_cap ?? 0;
          break;
        case "change":
          fieldA = a.price_change_percentage_24h ?? 0;
          fieldB = b.price_change_percentage_24h ?? 0;
          break;
        default:
          return 0;
      }
      return sortOrder === "asc" ? fieldA - fieldB : fieldB - fieldA;
    });
  }, [filteredCoins, sortField, sortOrder]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const formatCurrency = (value) => {
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency.toUpperCase(),
      }).format(value ?? 0);
    } catch {
      return value ?? "N/A";
    }
  };

  // Helper to produce a readable error string
  const formatError = (err) => {
    if (!err) return null;
    if (typeof err === "string") return err;
    if (err?.data) {
      try {
        return typeof err.data === "string"
          ? err.data
          : JSON.stringify(err.data, null, 2);
      } catch {
        return String(err.data);
      }
    }
    if (err?.status === 429)
      return "Rate limit exceeded. Please wait a moment.";
    if (err?.message) return err.message;
    try {
      return JSON.stringify(err, Object.getOwnPropertyNames(err), 2);
    } catch {
      return String(err);
    }
  };

  // Retry automatically if rate limit hits
  useEffect(() => {
    if (error && error?.status === 429) {
      const timer = setTimeout(() => refetch?.(), 2000); // retry after 2s
      return () => clearTimeout(timer);
    }
  }, [error, refetch]);

  // 🔹 Loading state
  if (isLoading) {
    return (
      <div className="space-y-2">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"
          />
        ))}
      </div>
    );
  }

  // 🔹 Error state (single block, prints formatted JSON)
  if (error) {
    const normalized = formatError(error);
    console.error("Coin fetch error (raw):", error);
    console.error("Coin fetch error (formatted):", normalized);

    // Check if it's rate limit error (429)
    const isRateLimit = error?.status === 429;

    return (
      <div className="text-center text-red-500 p-6">
        {isRateLimit ? (
          <>
            <p>
              ⚠️ API rate limit exceeded. Please wait a minute before trying
              again.
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
              CoinGecko free API allows limited requests. Try again later.
            </p>
          </>
        ) : (
          <>
            <p>⚠️ Failed to fetch coins. Please try again.</p>
            {normalized ? (
              <pre className="mt-2 text-sm text-gray-600 dark:text-gray-300 break-words whitespace-pre-wrap">
                {normalized}
              </pre>
            ) : null}
          </>
        )}
        <div className="mt-3 flex justify-center">
          <button
            onClick={() => refetch?.()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 overflow-x-auto">
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">
        Top Cryptocurrencies
      </h2>

      {/* Search bar */}
      <SearchBar onSearch={setSearchQuery} />

      {/* Table */}
      <table className="w-full border-collapse bg-white dark:bg-gray-900 shadow-md rounded-lg overflow-hidden">
        <thead className="bg-gray-100 dark:bg-gray-800 sticky top-0">
          <tr>
            <th className="px-4 py-2 text-left">#</th>
            <th className="px-4 py-2 text-left">Coin</th>
            <th
              className="px-4 py-2 text-right cursor-pointer hover:underline"
              onClick={() => handleSort("price")}
            >
              Price ({currency.toUpperCase()})
              {sortField === "price" && (sortOrder === "asc" ? " ↑" : " ↓")}
            </th>
            <th
              className="px-4 py-2 text-right cursor-pointer hover:underline"
              onClick={() => handleSort("change")}
            >
              24h %
              {sortField === "change" && (sortOrder === "asc" ? " ↑" : " ↓")}
            </th>
            <th
              className="px-4 py-2 text-right cursor-pointer hover:underline"
              onClick={() => handleSort("market_cap")}
            >
              Market Cap
              {sortField === "market_cap" &&
                (sortOrder === "asc" ? " ↑" : " ↓")}
            </th>
          </tr>
        </thead>

        <tbody>
          {sortedCoins.length === 0 ? (
            <tr>
              <td colSpan="5" className="text-center py-4 text-gray-500">
                No coins found.
              </td>
            </tr>
          ) : (
            sortedCoins.map((coin, index) => (
              <tr
                key={coin.id}
                className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <td className="px-4 py-2">
                  {(page - 1) * perPage + index + 1}
                </td>

                <td className="px-4 py-2 flex items-center gap-2">
                  <img src={coin.image} alt={coin.name} className="w-6 h-6" />
                  <Link
                    href={`/coin/${coin.id}`}
                    className="font-medium hover:underline text-blue-600 dark:text-blue-400"
                  >
                    {coin.name}
                  </Link>
                  <span className="text-xs text-gray-500 uppercase">
                    {coin.symbol}
                  </span>
                </td>

                <td className="px-4 py-2 text-right">
                  {formatCurrency(coin.current_price)}
                </td>

                <td
                  className={`px-4 py-2 text-right font-medium ${
                    coin.price_change_percentage_24h >= 0
                      ? "text-green-500"
                      : "text-red-500"
                  }`}
                >
                  {coin.price_change_percentage_24h?.toFixed(2) ?? "N/A"}%
                </td>

                <td className="px-4 py-2 text-right">
                  {formatCurrency(coin.market_cap)}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="flex justify-center gap-4 mt-4">
        <button
          onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
          disabled={page === 1}
          className={`px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded disabled:opacity-50 ${
            page === 1 ? "cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          Prev
        </button>

        <span className="px-4 py-2 text-gray-900 dark:text-gray-100">
          Page {page}
        </span>

        <button
          onClick={() => setPage((prev) => prev + 1)}
          disabled={page >= maxPages}
          className={`px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded disabled:opacity-50 ${
            page >= maxPages ? "cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          Next
        </button>
      </div>
    </div>
  );
}
