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
  resultLimit,
  resolveSource,
  stableId,
  withContext,
  type JsonRecord,
} from "../client.js";
import {
  assetTypeField,
  daysField,
  limitField,
  sourceFieldForAssetType,
  symbolField,
} from "../fields.js";

const inputFields = defineInputFields([
  assetTypeField,
  sourceFieldForAssetType,
  symbolField,
  daysField,
  limitField,
]);

const perform = (async (z, bundle) => {
  const symbol = requireSymbol(z, bundle.inputData.symbol);
  const days = periodDays(z, bundle.inputData.days);
  const limit = resultLimit(z, bundle.inputData.limit);
  const data = await getJson<JsonRecord>(
    z,
    `${detailPath(bundle.inputData, symbol)}/mentions`,
    { from: periodStart(days), limit, offset: 0 },
  );

  return withContext(data, bundle.inputData, {
    id: stableId("mentions", [
      bundle.inputData.asset_type,
      resolveSource(bundle.inputData),
      symbol,
      days,
      limit,
    ]),
    symbol,
    requested_days: days,
    requested_limit: limit,
  });
}) satisfies CreatePerform<InferInputData<typeof inputFields>>;

export default defineCreate({
  key: "get_asset_mentions",
  noun: "Asset Mentions",
  display: {
    label: "Get Asset Mentions (Professional)",
    description:
      "Gets recent raw mentions for a stock or crypto asset. Requires an Adanos Professional account.",
  },
  operation: {
    inputFields,
    perform,
    sample: {
      id: "mentions_949f4a5c01b493337de6eff8",
      asset_type: "stock",
      source: "reddit",
      symbol: "AAPL",
      ticker: "AAPL",
      period_days: 7,
      count: 1,
      requested_days: 7,
      requested_limit: 20,
      results: [
        {
          post_id: "post_123",
          subreddit: "stocks",
          author: "market_user",
          text_snippet: "AAPL sentiment remains constructive.",
          created_utc: "2026-07-22T08:30:00Z",
          upvotes: 42,
          sentiment_score: 0.55,
          sentiment_label: "positive",
        },
      ],
    },
    outputFields: [
      { key: "id", label: "Result ID" },
      { key: "asset_type", label: "Asset Type" },
      { key: "source", label: "Sentiment Source" },
      { key: "symbol", label: "Asset Symbol" },
      { key: "count", label: "Matching Mentions", type: "integer" },
      { key: "period_days", label: "Period Days", type: "integer" },
      {
        key: "results",
        label: "Mentions",
        list: true,
        children: [
          { key: "created_utc", label: "Created At", type: "datetime" },
          { key: "author", label: "Author" },
          { key: "text_snippet", label: "Text Snippet" },
          { key: "sentiment_score", label: "Sentiment Score", type: "number" },
          { key: "sentiment_label", label: "Sentiment Label" },
          { key: "upvotes", label: "Upvotes", type: "integer" },
          { key: "url", label: "URL" },
        ],
      },
    ],
  },
});
