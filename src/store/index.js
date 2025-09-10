// src/store/index.js
import { configureStore } from "@reduxjs/toolkit";
import { coinsApi } from "./slices/coinsApiSlice";
import themeReducer from "./slices/themeSlice";
import currencyReducer from "./slices/currencySlice";

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    currency: currencyReducer,
    [coinsApi.reducerPath]: coinsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(coinsApi.middleware),
});
