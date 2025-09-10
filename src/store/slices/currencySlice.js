import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "crypto_checker_currency";

const SUPPORTED_CURRENCIES = [
  { code: "usd", symbol: "$" },
  { code: "inr", symbol: "₹" },
  { code: "eur", symbol: "€" },
];

const getInitialCurrency = () => {
  if (typeof window === "undefined") return "usd";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_CURRENCIES.find(c => c.code === saved)) return saved;
    return "usd";
  } catch (err) {
    return "usd";
  }
};

const currencySlice = createSlice({
  name: "currency",
  initialState: { code: getInitialCurrency() },
  reducers: {
    setCurrency: (state, action) => {
      if (SUPPORTED_CURRENCIES.find(c => c.code === action.payload)) {
        state.code = action.payload;
        localStorage.setItem(STORAGE_KEY, action.payload);
      }
    },
  },
});

export const { setCurrency } = currencySlice.actions;
export default currencySlice.reducer;
export { SUPPORTED_CURRENCIES };
