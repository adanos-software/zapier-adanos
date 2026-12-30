import {
  defineCreate,
  defineInputFields,
  type CreatePerform,
  type InferInputData,
} from "zapier-platform-core";

import {
  detailPath,
  getJson,
  periodDays,
  periodStart,
  requireSymbol,
  resolveSource,
  stableId,
  withContext,
  type JsonRecord,
} from "../client.js";
import {
  assetTypeField,
  daysField,
  sourceFieldForAssetType,
  symbolField,
} from "../fields.js";

const inputFields = defineInputFields([
  assetTypeField,
  sourceFieldForAssetType,
  symbolField,
  daysField,
]);

const perform = (async (z, bundle) => {
  const symbol = requireSymbol(z, bundle.inputData.symbol);
  const days = periodDays(z, bundle.inputData.days);
  const data = await getJson<JsonRecord>(
    z,
    detailPath(bundle.inputData, symbol),
    { from: periodStart(days) },
  );

  return withContext(data, bundle.inputData, {
    id: stableId("sentiment", [
      bundle.inputData.asset_type,
      resolveSource(bundle.inputData),
      symbol,
      days,
    ]),
    symbol,
    requested_days: days,
  });
}) satisfies CreatePerform<InferInputData<typeof inputFields>>;

export default defineCreate({
  key: "get_asset_sentiment",
  noun: "Asset Sentiment",
  display: {
    label: "Get Asset Sentiment",
    description: "Gets sentiment data for a stock or crypto asset.",
  },
  operation: {
    inputFields,
    perform,
    sample: {
      id: "sentiment_0e594c2f14b44c214d3e47d5",
      asset_type: "stock",
      source: "reddit",
      symbol: "AAPL",
      ticker: "AAPL",
      company_name: "Apple Inc.",
      found: true,
      buzz_score: 72.4,
      mentions: 184,
      sentiment_score: 0.38,
      bullish_pct: 64,
      bearish_pct: 21,
      trend: "rising",
      period_days: 7,
      requested_days: 7,
    },
    outputFields: [
      { key: "id", label: "Result ID" },
      { key: "asset_type", label: "Asset Type" },
      { key: "source", label: "Sentiment Source" },
      { key: "symbol", label: "Asset Symbol" },
      { key: "ticker", label: "Stock Ticker" },
      { key: "company_name", label: "Company Name" },
      { key: "name", label: "Asset Name" },
      { key: "found", label: "Found", type: "boolean" },
      { key: "buzz_score", label: "Buzz Score", type: "number" },
      { key: "mentions", label: "Mentions", type: "integer" },
      { key: "sentiment_score", label: "Sentiment Score", type: "number" },
      { key: "bullish_pct", label: "Bullish Percentage", type: "number" },
      { key: "bearish_pct", label: "Bearish Percentage", type: "number" },
      { key: "trend", label: "Trend" },
      { key: "period_days", label: "Period Days", type: "integer" },
      { key: "requested_days", label: "Requested Days", type: "integer" },
    ],
  },
});
