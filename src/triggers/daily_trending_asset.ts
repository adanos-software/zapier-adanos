import {
  defineInputFields,
  defineTrigger,
  type InferInputData,
  type PollingTriggerPerform,
} from "zapier-platform-core";

import {
  basePath,
  getJson,
  periodDays,
  periodStart,
  recordArray,
  resultLimit,
  resolveAssetType,
  resolveSource,
  stableId,
} from "../client.js";
import {
  assetTypeField,
  daysField,
  limitField,
  sourceFieldForAssetType,
} from "../fields.js";

const inputFields = defineInputFields([
  assetTypeField,
  sourceFieldForAssetType,
  daysField,
  limitField,
]);

const perform = (async (z, bundle) => {
  const days = periodDays(z, bundle.inputData.days);
  const limit = resultLimit(z, bundle.inputData.limit);
  const assets = recordArray(
    await getJson<unknown>(z, `${basePath(bundle.inputData)}/trending`, {
      from: periodStart(days),
      limit,
      offset: 0,
    }),
  );
  const snapshotDate = new Date().toISOString().slice(0, 10);
  const assetType = resolveAssetType(bundle.inputData);
  const source = resolveSource(bundle.inputData);

  return assets.map((asset, index) => {
    const symbol = String(asset.ticker ?? asset.symbol ?? "").toUpperCase();
    return {
      ...asset,
      id: stableId("trending", [assetType, source, symbol, snapshotDate]),
      asset_type: assetType,
      source,
      symbol,
      rank: Number(asset.rank ?? index + 1),
      snapshot_date: snapshotDate,
    };
  });
}) satisfies PollingTriggerPerform<InferInputData<typeof inputFields>>;

export default defineTrigger({
  key: "daily_trending_asset",
  noun: "Daily Trending Asset",
  display: {
    label: "New Daily Trending Asset",
    description:
      "Triggers when an asset appears in the selected daily trending snapshot.",
  },
  operation: {
    type: "polling",
    inputFields,
    perform,
    sample: {
      id: "trending_b98879563ea10559f5cf9af0",
      asset_type: "stock",
      source: "reddit",
      symbol: "NVDA",
      ticker: "NVDA",
      company_name: "NVIDIA Corporation",
      rank: 1,
      snapshot_date: "2026-07-22",
      buzz_score: 88.2,
      mentions: 412,
      sentiment_score: 0.44,
      trend: "rising",
    },
    outputFields: [
      { key: "id", label: "Snapshot ID", primary: true },
      { key: "asset_type", label: "Asset Type" },
      { key: "source", label: "Sentiment Source" },
      { key: "symbol", label: "Asset Symbol" },
      { key: "ticker", label: "Stock Ticker" },
      { key: "company_name", label: "Company Name" },
      { key: "name", label: "Asset Name" },
      { key: "rank", label: "Rank", type: "integer" },
      { key: "snapshot_date", label: "Snapshot Date", type: "datetime" },
      { key: "buzz_score", label: "Buzz Score", type: "number" },
      { key: "mentions", label: "Mentions", type: "integer" },
      { key: "sentiment_score", label: "Sentiment Score", type: "number" },
      { key: "bullish_pct", label: "Bullish Percentage", type: "number" },
      { key: "bearish_pct", label: "Bearish Percentage", type: "number" },
      { key: "trend", label: "Trend" },
    ],
  },
});
