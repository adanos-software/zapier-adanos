import {
  defineCreate,
  defineInputFields,
  type CreatePerform,
  type InferInputData,
} from "zapier-platform-core";

import {
  basePath,
  getJson,
  periodDays,
  periodStart,
  resolveSource,
  stableId,
  withContext,
  type JsonRecord,
} from "../client.js";
import {
  assetTypeField,
  daysField,
  sourceFieldForAssetType,
} from "../fields.js";

const inputFields = defineInputFields([
  assetTypeField,
  sourceFieldForAssetType,
  daysField,
]);

const perform = (async (z, bundle) => {
  const days = periodDays(z, bundle.inputData.days);
  const data = await getJson<JsonRecord>(
    z,
    `${basePath(bundle.inputData)}/market-sentiment`,
    { from: periodStart(days) },
  );

  return withContext(data, bundle.inputData, {
    id: stableId("market", [
      bundle.inputData.asset_type,
      resolveSource(bundle.inputData),
      days,
    ]),
    requested_days: days,
  });
}) satisfies CreatePerform<InferInputData<typeof inputFields>>;

export default defineCreate({
  key: "get_market_sentiment",
  noun: "Market Sentiment",
  display: {
    label: "Get Market Sentiment",
    description: "Gets an aggregate stock or crypto market sentiment snapshot.",
  },
  operation: {
    inputFields,
    perform,
    sample: {
      id: "market_99f166b6cb49fe9da9b771fe",
      asset_type: "stock",
      source: "news",
      requested_days: 7,
      sentiment_score: 0.21,
      bullish_pct: 55,
      bearish_pct: 28,
      mentions: 2840,
      active_tickers: 326,
      trend: "stable",
    },
    outputFields: [
      { key: "id", label: "Result ID" },
      { key: "asset_type", label: "Asset Type" },
      { key: "source", label: "Sentiment Source" },
      { key: "sentiment_score", label: "Sentiment Score", type: "number" },
      { key: "bullish_pct", label: "Bullish Percentage", type: "number" },
      { key: "bearish_pct", label: "Bearish Percentage", type: "number" },
      { key: "mentions", label: "Mentions", type: "integer" },
      { key: "active_tickers", label: "Active Tickers", type: "integer" },
      { key: "active_tokens", label: "Active Tokens", type: "integer" },
      { key: "trend", label: "Trend" },
      { key: "requested_days", label: "Requested Days", type: "integer" },
    ],
  },
});
