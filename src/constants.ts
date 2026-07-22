export const API_BASE_URL = "https://api.adanos.org";

export const STOCK_SOURCES = ["reddit", "x", "news", "polymarket"] as const;

export type AssetType = "stock" | "crypto";
export type StockSource = (typeof STOCK_SOURCES)[number];

export const DEFAULT_DAYS = 7;
export const DEFAULT_LIMIT = 20;
export const MAX_RESULTS = 100;
