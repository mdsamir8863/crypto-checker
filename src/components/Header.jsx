"use client";

import { useDispatch, useSelector } from "react-redux";
import { toggleTheme } from "@/store/slices/themeSlice";
import { setCurrency, SUPPORTED_CURRENCIES } from "@/store/slices/currencySlice";
import { Moon, Sun } from "lucide-react";
import { useMounted } from "@/hooks/useMounted";

export default function Header() {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.theme.mode);
  const currency = useSelector((state) => state.currency.code);

  const mounted = useMounted();

  const handleThemeToggle = () => {
    dispatch(toggleTheme());
  };

  const handleCurrencyChange = (e) => {
    dispatch(setCurrency(e.target.value));
  };

  return (
    <header className="flex justify-between items-center px-6 py-4 shadow-md bg-white dark:bg-gray-900">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
        Crypto Checker
      </h1>

      <div className="flex items-center gap-4">
        {/* Currency Dropdown */}
        <select
          value={currency}
          onChange={handleCurrencyChange}
          className="px-3 py-2 rounded-lg border dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        >
          {SUPPORTED_CURRENCIES.map((cur) => (
            <option key={cur.code} value={cur.code}>
              {cur.code.toUpperCase()} ({cur.symbol})
            </option>
          ))}
        </select>

        {/* Theme Toggle */}
        <button
          onClick={handleThemeToggle}
          className="p-2 rounded-full bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:scale-105 transition-transform"
        >
          {mounted ? (
            theme === "light" ? <Moon size={20} /> : <Sun size={20} />
          ) : (
            <div className="w-5 h-5" /> // placeholder div to avoid mismatch
          )}
        </button>
      </div>
    </header>
  );
}
