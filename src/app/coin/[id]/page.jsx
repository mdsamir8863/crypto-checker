"use client";

import { useState, useMemo, useEffect } from "react";
import { useParams } from "next/navigation";
import { useSelector } from "react-redux";
import Link from "next/link";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import {
  useGetCoinByIdQuery,
  useGetCoinMarketChartQuery,
} from "@/store/slices/coinsApiSlice";

// Register chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

export default function CoinDetailPage() {
  const { id } = useParams();
  const currency = useSelector((state) => state.currency.code);

  // Chart timeframe state
  const [days, setDays] = useState(7);

  // Fetch coin details
  const {
    data: coin,
    isLoading: detailsLoading,
    error: detailsError,
    refetch: refetchDetails,
  } = useGetCoinByIdQuery(
    { id, currency },
    { refetchOnMountOrArgChange: true }
  );

  // Fetch market chart data
  const {
    data: chartData,
    isLoading: chartLoading,
    error: chartError,
    refetch: refetchChart,
  } = useGetCoinMarketChartQuery(
    { id, currency, days },
    { refetchOnMountOrArgChange: true }
  );

  // Format currency safely
  const formatCurrency = (value, options = {}) => {
    if (value === null || value === undefined || Number.isNaN(Number(value)))
      return "N/A";
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: String(currency).toUpperCase(),
        maximumFractionDigits: options.maxFractionDigits ?? 0,
      }).format(value);
    } catch {
      return String(value);
    }
  };

  // Memoize chart datasets and labels (always called)
  const {
    labels,
    priceDataset,
    marketCapDataset,
    volumeDataset,
  } = useMemo(() => {
    const prices = chartData?.prices ?? [];
    const marketCaps = chartData?.market_caps ?? [];
    const volumes = chartData?.total_volumes ?? [];

    const labels = prices.map((p) =>
      days === 1
        ? new Date(p[0]).toLocaleTimeString()
        : new Date(p[0]).toLocaleDateString()
    );

    const priceDataset = prices.length
      ? {
          label: "Price",
          data: prices.map((p) => p[1]),
          borderColor: "rgb(75, 192, 192)",
          tension: 0.3,
        }
      : null;

    const marketCapDataset = marketCaps.length
      ? {
          label: "Market Cap",
          data: marketCaps.map((m) => m[1]),
          borderColor: "rgb(153, 102, 255)",
          tension: 0.3,
        }
      : null;

    const volumeDataset = volumes.length
      ? {
          label: "Total Volume",
          data: volumes.map((v) => v[1]),
          borderColor: "rgb(255, 159, 64)",
          tension: 0.3,
        }
      : null;

    return { labels, priceDataset, marketCapDataset, volumeDataset };
  }, [chartData, days]);

  // Combined chart payload (memoized)
  const chartPayload = useMemo(
    () => ({
      labels,
      datasets: [priceDataset, marketCapDataset, volumeDataset].filter(Boolean),
    }),
    [labels, priceDataset, marketCapDataset, volumeDataset]
  );

  // Chart options (memoized)
  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: true, position: "top" },
        tooltip: {
          callbacks: {
            label: (context) => {
              const dsLabel = context.dataset?.label ?? "";
              const raw = context.raw;
              if (dsLabel === "Price") {
                return `${dsLabel}: ${new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: String(currency).toUpperCase(),
                  maximumFractionDigits: 6,
                }).format(raw)}`;
              }
              return `${dsLabel}: ${new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: String(currency).toUpperCase(),
                notation: "compact",
                maximumFractionDigits: 2,
              }).format(raw)}`;
            },
          },
        },
      },
      scales: {
        x: { ticks: { color: "#6b7280" } },
        y: {
          type: "linear",
          display: true,
          position: "left",
          ticks: {
            color: "#6b7280",
            callback: (value) =>
              new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: String(currency).toUpperCase(),
                maximumFractionDigits: 6,
              }).format(value),
          },
        },
        y1: {
          type: "linear",
          display: true,
          position: "right",
          grid: { drawOnChartArea: false },
          ticks: {
            color: "#6b7280",
            callback: (value) =>
              new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: String(currency).toUpperCase(),
                notation: "compact",
                maximumFractionDigits: 2,
              }).format(value),
          },
        },
      },
    }),
    [currency]
  );

  // IMPORTANT: all hooks must run unconditionally and in the same order.
  // Move any useEffect (or other hooks) above early returns so hook order never changes.

  // Retry effect (kept before early returns to preserve hook order)
  useEffect(() => {
    if (detailsError || chartError) {
      const timer = setTimeout(() => {
        // safe-guard: refetch functions exist
        try {
          refetchDetails?.();
        } catch {}
        try {
          refetchChart?.();
        } catch {}
      }, 1500); // Retry after 1.5 seconds
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [detailsError, chartError, refetchDetails, refetchChart]);

  // Loading state for coin details
  if (detailsLoading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-6 w-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-24 w-full bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      </div>
    );
  }

  // Error state for coin details
  if (detailsError || !coin) {
    // Check if it's a rate limit error (429)
    const isRateLimit = detailsError?.status === 429;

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
          <p>⚠️ Failed to load coin details. Please try again.</p>
        )}

        <div className="mt-3 flex justify-center gap-3">
          <button
            onClick={() => {
              refetchDetails?.();
              refetchChart?.();
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            Retry
          </button>
          <Link href="/" className="px-4 py-2 rounded border">
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  // Chart range options
  const ranges = [
    { label: "1D", value: 1 },
    { label: "7D", value: 7 },
    { label: "30D", value: 30 },
    { label: "1Y", value: 365 },
  ];

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Coin header */}
      <div className="flex items-center gap-4 mb-6">
        <img
          src={coin.image?.large}
          alt={coin.name}
          className="w-16 h-16 rounded-full"
        />
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {coin.name}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 uppercase">
            {coin.symbol}
          </p>
        </div>
      </div>

      {/* Market info and description */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="space-y-3">
          <p className="text-lg">
            <span className="font-medium">Current Price:</span>{" "}
            {coin.market_data?.current_price?.[currency]
              ? formatCurrency(coin.market_data.current_price[currency], {
                  maxFractionDigits: 6,
                })
              : "N/A"}
          </p>

          <p
            className={`text-lg font-medium ${
              coin.market_data?.price_change_percentage_24h >= 0
                ? "text-green-500"
                : "text-red-500"
            }`}
          >
            24h Change:{" "}
            {coin.market_data?.price_change_percentage_24h !== undefined
              ? coin.market_data.price_change_percentage_24h.toFixed(2)
              : "N/A"}
            %
          </p>

          <p className="text-lg">
            <span className="font-medium">Market Cap:</span>{" "}
            {coin.market_data?.market_cap?.[currency]
              ? formatCurrency(coin.market_data.market_cap[currency])
              : "N/A"}
          </p>

          <p className="text-lg">
            <span className="font-medium">Total Volume:</span>{" "}
            {coin.market_data?.total_volume?.[currency]
              ? formatCurrency(coin.market_data.total_volume[currency])
              : "N/A"}
          </p>

          <p className="text-lg">
            <span className="font-medium">Rank:</span> #
            {coin.market_cap_rank ?? "N/A"}
          </p>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2 text-gray-900 dark:text-gray-100">
            About {coin.name}
          </h2>
          <p
            className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed"
            dangerouslySetInnerHTML={{
              __html: coin.description?.en
                ? coin.description.en.slice(0, 500) +
                  (coin.description.en.length > 500 ? "..." : "")
                : "No description available.",
            }}
          />
        </div>
      </div>

      {/* Chart card */}
      <div className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            {coin.name} Price & Metrics
          </h2>

          <div className="flex gap-2">
            {ranges.map((r) => (
              <button
                key={r.value}
                onClick={() => setDays(r.value)}
                className={`px-3 py-1 rounded ${
                  days === r.value
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ height: 360 }}>
          {chartLoading ? (
            <p className="text-center text-gray-500">Loading chart...</p>
          ) : chartError ? (
            <div className="text-center text-red-500">
              {chartError?.status === 429 ? (
                <p>
                  ⚠️ API rate limit exceeded. Please wait a minute before trying
                  again.
                </p>
              ) : (
                <p>⚠️ Failed to load chart.</p>
              )}
              <div className="mt-3">
                <button
                  onClick={() => refetchChart?.()}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                >
                  Retry Chart
                </button>
              </div>
            </div>
          ) : (
            <Line data={chartPayload} options={chartOptions} />
          )}
        </div>
      </div>

      {/* Back link */}
      <div className="mt-8">
        <Link
          href="/"
          className="text-blue-600 hover:underline dark:text-blue-400"
        >
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}
