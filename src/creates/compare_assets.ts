import {
  defineCreate,
  defineInputFields,
  type CreatePerform,
  type InferInputData,
} from "zapier-platform-core";

import {
  basePath,
  getJson,
  parseSymbols,
  periodDays,
  periodStart,
  resolveAssetType,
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
  {
    key: "symbols",
    label: "Tickers or Symbols",
    type: "string",
    required: true,
    helpText:
      "Enter 2-10 comma-separated values, such as AAPL,NVDA or BTC,ETH.",
  },
  daysField,
]);

const perform = (async (z, bundle) => {
  const symbols = parseSymbols(bundle.inputData.symbols);
  if (symbols.length < 2 || symbols.length > 10) {
    throw new z.errors.Error(
      "Enter between 2 and 10 distinct tickers or symbols.",
      "InvalidAssetList",
      400,
    );
  }

  const days = periodDays(z, bundle.inputData.days);
  const parameter =
    resolveAssetType(bundle.inputData) === "crypto" ? "symbols" : "tickers";
  const data = await getJson<JsonRecord>(
    z,
    `${basePath(bundle.inputData)}/compare`,
    {
      from: periodStart(days),
      [parameter]: symbols.join(","),
    },
  );

  return withContext(data, bundle.inputData, {
    id: stableId("compare", [
      bundle.inputData.asset_type,
      resolveSource(bundle.inputData),
      symbols,
      days,
    ]),
    requested_symbols: symbols.join(","),
    requested_days: days,
  });
}) satisfies CreatePerform<InferInputData<typeof inputFields>>;

export default defineCreate({
  key: "compare_assets",
  noun: "Asset Comparison",
  display: {
    label: "Compare Assets",
    description: "Compares sentiment for multiple stocks or crypto assets.",
  },
  operation: {
    inputFields,
    perform,
    sample: {
      id: "compare_ea99e2b36d060c00311523dd",
      asset_type: "stock",
      source: "reddit",
      requested_symbols: "AAPL,NVDA",
      requested_days: 7,
      period_days: 7,
      results: [
        { ticker: "NVDA", buzz_score: 88.2, sentiment_score: 0.44 },
        { ticker: "AAPL", buzz_score: 72.4, sentiment_score: 0.38 },
      ],
    },
    outputFields: [
      { key: "id", label: "Result ID" },
      { key: "asset_type", label: "Asset Type" },
      { key: "source", label: "Sentiment Source" },
      { key: "requested_symbols", label: "Requested Symbols" },
      { key: "requested_days", label: "Requested Days", type: "integer" },
      { key: "period_days", label: "Period Days", type: "integer" },
      {
        key: "results",
        label: "Comparison Results",
        list: true,
        children: [
          { key: "ticker", label: "Stock Ticker" },
          { key: "symbol", label: "Crypto Symbol" },
          { key: "buzz_score", label: "Buzz Score", type: "number" },
          { key: "mentions", label: "Mentions", type: "integer" },
          { key: "sentiment_score", label: "Sentiment Score", type: "number" },
          { key: "trend", label: "Trend" },
        ],
      },
    ],
  },
});
