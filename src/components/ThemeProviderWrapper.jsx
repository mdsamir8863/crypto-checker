"use client";

import { useSelector } from "react-redux";
import { useEffect } from "react";

export default function ThemeProviderWrapper({ children }) {
  const theme = useSelector((state) => state.theme.mode);

  // Add/remove dark class on <body>
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  return <>{children}</>;
}
