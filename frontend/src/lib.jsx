import React, { createContext, useContext, useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:4000/api" : "/api");
export const SUPPORT_EMAIL = import.meta.env.VITE_SUPPORT_EMAIL || "";
export const currencies = { USD: "US Dollar", LKR: "Sri Lankan Rupee", EUR: "Euro", GBP: "British Pound" };

export const store = {
  get(key, fallback) { try { return localStorage.getItem(`cloudcost-${key}`) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { value == null ? localStorage.removeItem(`cloudcost-${key}`) : localStorage.setItem(`cloudcost-${key}`, value); } catch { /* private mode */ } }
};

export async function api(path, options = {}) {
  const token = store.get("token", "");
  let response;
  try {
    response = await fetch(`${API}${path}`, { ...options, headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) } });
  } catch { throw new Error("Could not reach the CloudCost API."); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && token) window.dispatchEvent(new Event("cloudcost-signout"));
    throw new Error(data.error || "Request failed.");
  }
  return data;
}

// Daily rates from ExchangeRate-API's open endpoint, cached for 12 hours.
async function fetchRates() {
  try {
    const cached = JSON.parse(store.get("rates", "null"));
    if (cached && Date.now() - cached.at < 43200000) return cached.rates;
  } catch { /* refetch */ }
  const data = await (await fetch("https://open.er-api.com/v6/latest/USD")).json();
  if (data.result !== "success") throw new Error("rates unavailable");
  store.set("rates", JSON.stringify({ at: Date.now(), rates: data.rates }));
  return data.rates;
}

const Settings = createContext(null);
export const useSettings = () => useContext(Settings);

export function SettingsProvider({ children }) {
  const [currency, setCurrency] = useState(() => store.get("currency", "USD"));
  const [tips, setTips] = useState(() => store.get("tips", "true") === "true");
  const [theme, setTheme] = useState(() => store.get("theme", "dark"));
  const [rate, setRate] = useState(null);
  const [rateError, setRateError] = useState(false);

  useEffect(() => { store.set("currency", currency); store.set("tips", String(tips)); }, [currency, tips]);
  useEffect(() => { store.set("theme", theme); document.body.classList.toggle("light", theme === "light"); }, [theme]);
  useEffect(() => {
    setRate(null); setRateError(false);
    if (currency === "USD") return;
    let current = true;
    fetchRates().then(r => { if (!current) return; r[currency] ? setRate(r[currency]) : setRateError(true); }).catch(() => current && setRateError(true));
    return () => { current = false; };
  }, [currency]);

  // Show USD until a rate is loaded, so a number never carries the wrong currency.
  const shown = currency !== "USD" && rate ? currency : "USD";
  const money = value => new Intl.NumberFormat("en-US", { style: "currency", currency: shown, currencyDisplay: shown === "LKR" ? "code" : "narrowSymbol" }).format(Number(value || 0) * (shown === "USD" ? 1 : rate));

  return <Settings.Provider value={{ currency, setCurrency, tips, setTips, theme, setTheme, money, shown, rateError }}>{children}</Settings.Provider>;
}
