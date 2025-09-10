"use client";

import { useState } from "react";

export default function SearchBar({ onSearch }) {
  const [query, setQuery] = useState("");

  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    onSearch(value); // parent ko query pass karenge
  };

  return (
    <div className="mb-4 w-full flex justify-center">
      <input
        type="text"
        placeholder="Search by coin name or symbol..."
        value={query}
        onChange={handleChange}
        className="w-[98%] px-4 py-2 border rounded-lg bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}
