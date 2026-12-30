import { createHash } from "node:crypto";

import type { ZObject } from "zapier-platform-core";

import {
  API_BASE_URL,
  DEFAULT_DAYS,
  DEFAULT_LIMIT,
  MAX_RESULTS,
  STOCK_SOURCES,
  type AssetType,
  type StockSource,
} from "./constants.js";

export type JsonRecord = Record<string, unknown>;

export interface AssetInput {
  asset_type?: string;
  source?: string;
}

function integerInRange(
  z: ZObject,
  value: unknown,
  fallback: number,
  minimum: number,
  maximum: number,
  label: string,
): number {
  if (value === undefined || value === null || value === "") {
    return fallback;
  }
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(parsed) || parsed < minimum || parsed > maximum) {
    throw new z.errors.Error(
      `${label} must be an integer between ${minimum} and ${maximum}.`,
      "InvalidNumericInput",
      400,
    );
  }
  return parsed;
}

export function resolveAssetType(input: AssetInput): AssetType {
  return input.asset_type === "crypto" ? "crypto" : "stock";
}

export function resolveSource(input: AssetInput): StockSource {
  if (resolveAssetType(input) === "crypto") {
    return "reddit";
  }
  return STOCK_SOURCES.includes(input.source as StockSource)
    ? (input.source as StockSource)
    : "reddit";
}

export function normalizeSymbol(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/^\$/, "");
}

export function requireSymbol(z: ZObject, value: unknown): string {
  const symbol = normalizeSymbol(value);
  if (!symbol) {
    throw new z.errors.Error(
      "Ticker or Symbol is required.",
      "MissingAssetSymbol",
      400,
    );
  }
  return symbol;
}

export function periodDays(z: ZObject, value: unknown): number {
  return integerInRange(z, value, DEFAULT_DAYS, 1, 365, "Lookback Days");
}

/** First UTC day of a window of `days` calendar days that ends today. */
export function periodStart(days: number): string {
  const start = new Date();
  start.setUTCDate(start.getUTCDate() - (days - 1));
  return start.toISOString().slice(0, 10);
}

export function resultLimit(z: ZObject, value: unknown): number {
  return integerInRange(
    z,
    value,
    DEFAULT_LIMIT,
    1,
    MAX_RESULTS,
    "Result Limit",
  );
}

export function searchResultLimit(z: ZObject, value: unknown): number {
  return integerInRange(z, value, DEFAULT_LIMIT, 1, 50, "Result Limit");
}

export function parseSymbols(value: unknown): string[] {
  return [
    ...new Set(
      String(value ?? "")
        .split(",")
        .map(normalizeSymbol)
        .filter(Boolean),
    ),
  ];
}

export function recordArray(value: unknown): JsonRecord[] {
  return Array.isArray(value)
    ? value.filter(
        (item): item is JsonRecord =>
          item !== null && typeof item === "object" && !Array.isArray(item),
      )
    : [];
}

export function basePath(input: AssetInput): string {
  if (resolveAssetType(input) === "crypto") {
    return "/reddit/crypto/v1";
  }
  return `/${resolveSource(input)}/stocks/v1`;
}

export function detailPath(input: AssetInput, symbol: string): string {
  const resource = resolveAssetType(input) === "crypto" ? "token" : "stock";
  return `${basePath(input)}/${resource}/${encodeURIComponent(symbol)}`;
}

export function stableId(prefix: string, parts: unknown[]): string {
  const digest = createHash("sha256")
    .update(JSON.stringify(parts))
    .digest("hex")
    .slice(0, 24);
  return `${prefix}_${digest}`;
}

export function mentionId(
  mention: JsonRecord,
  input: AssetInput,
  symbol: string,
): string {
  const sourceIdentifiers = [
    mention.id,
    mention.tweet_id,
    mention.article_id,
    mention.trade_id,
    mention.post_id,
    mention.comment_id,
    mention.url,
    mention.article_url,
  ].filter((value) => value !== undefined && value !== null && value !== "");
  const identifiers = sourceIdentifiers.length
    ? sourceIdentifiers
    : [mention.created_utc, mention.author, mention.text_snippet];

  return stableId("mention", [
    resolveAssetType(input),
    resolveSource(input),
    symbol,
    ...identifiers,
  ]);
}

export async function getJson<T>(
  z: ZObject,
  path: string,
  params: Record<string, string | number | boolean | undefined> = {},
): Promise<T> {
  const response = await z.request({
    method: "GET",
    url: `${API_BASE_URL}${path}`,
    params,
  });
  return response.data as T;
}

export function withContext(
  data: JsonRecord,
  input: AssetInput,
  extra: JsonRecord = {},
): JsonRecord {
  return {
    ...data,
    asset_type: resolveAssetType(input),
    source: resolveSource(input),
    ...extra,
  };
}
