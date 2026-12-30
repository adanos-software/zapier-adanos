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
  recordArray,
  resultLimit,
  resolveSource,
  stableId,
  withContext,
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
  const results = recordArray(
    await getJson<unknown>(z, `${basePath(bundle.inputData)}/trending`, {
      from: periodStart(days),
      limit,
      offset: 0,
    }),
  );

  return withContext({}, bundle.inputData, {
    id: stableId("trending", [
      bundle.inputData.asset_type,
      resolveSource(bundle.inputData),
      days,
      limit,
    ]),
    requested_days: days,
    count: results.length,
    results,
  });
}) satisfies CreatePerform<InferInputData<typeof inputFields>>;

export default defineCreate({
  key: "get_trending_assets",
  noun: "Trending Assets",
  display: {
    label: "Get Trending Assets",
    description: "Gets the highest-buzz stocks or crypto assets.",
  },
  operation: {
    inputFields,
    perform,
    sample: {
      id: "trending_4667a0ede6d754cdce9854c8",
      asset_type: "stock",
      source: "reddit",
      requested_days: 7,
      count: 1,
      results: [
        {
          ticker: "NVDA",
          company_name: "NVIDIA Corporation",
          buzz_score: 88.2,
          mentions: 412,
          sentiment_score: 0.44,
          trend: "rising",
        },
      ],
    },
    outputFields: [
      { key: "id", label: "Result ID" },
      { key: "asset_type", label: "Asset Type" },
      { key: "source", label: "Sentiment Source" },
      { key: "requested_days", label: "Requested Days", type: "integer" },
      { key: "count", label: "Result Count", type: "integer" },
      {
        key: "results",
        label: "Trending Assets",
        list: true,
        children: [
          { key: "ticker", label: "Stock Ticker" },
          { key: "symbol", label: "Crypto Symbol" },
          { key: "company_name", label: "Company Name" },
          { key: "name", label: "Asset Name" },
          { key: "buzz_score", label: "Buzz Score", type: "number" },
          { key: "mentions", label: "Mentions", type: "integer" },
          { key: "sentiment_score", label: "Sentiment Score", type: "number" },
          { key: "trend", label: "Trend" },
        ],
      },
    ],
  },
});
