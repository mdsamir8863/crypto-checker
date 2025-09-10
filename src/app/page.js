import TopCoins from "@/components/TopCoins";

export default function HomePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <h1 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
        Welcome to Crypto Checker!
      </h1>
      <p className="mb-6 text-gray-600 dark:text-gray-300">
        Track real-time cryptocurrency prices with ease. Use the theme toggle in
        the header to switch between light and dark modes. Start exploring the
        world of crypto now!
      </p>

      {/* Coins List */}
      <TopCoins />

      {/* Footer */}
      <footer className="mt-12 text-center text-sm text-gray-500 dark:text-gray-400">
        Powered by{" "}
        <a
          href="https://www.coingecko.com"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-blue-600 dark:hover:text-blue-400"
        >
          CoinGecko
        </a>
      </footer>
    </div>
  );
}
