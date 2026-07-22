import {
  defineCreate,
  defineInputFields,
  type CreatePerform,
  type InferInputData,
} from "zapier-platform-core";

import {
  basePath,
  getJson,
  resolveSource,
  searchResultLimit,
  stableId,
  withContext,
  type JsonRecord,
} from "../client.js";
import { assetTypeField, sourceFieldForAssetType } from "../fields.js";

const inputFields = defineInputFields([
  assetTypeField,
  sourceFieldForAssetType,
  {
    key: "query",
    label: "Search Query",
    type: "string",
    required: true,
    helpText: "Search by ticker, symbol, company name, token name, or alias.",
  },
  {
    key: "limit",
    label: "Result Limit",
    type: "integer",
    required: true,
    default: "20",
    helpText: "Return between 1 and 50 matching assets.",
  },
]);

const perform = (async (z, bundle) => {
  const query = String(bundle.inputData.query).trim();
  const limit = searchResultLimit(z, bundle.inputData.limit);
  const data = await getJson<JsonRecord>(
    z,
    `${basePath(bundle.inputData)}/search`,
    {
      q: query,
      limit,
    },
  );

  return withContext(data, bundle.inputData, {
    id: stableId("search", [
      bundle.inputData.asset_type,
      resolveSource(bundle.inputData),
      query,
      limit,
    ]),
    requested_query: query,
    requested_limit: limit,
  });
}) satisfies CreatePerform<InferInputData<typeof inputFields>>;

export default defineCreate({
  key: "search_assets",
  noun: "Asset Search",
  display: {
    label: "Search Assets",
    description: "Searches supported stocks or crypto assets.",
  },
  operation: {
    inputFields,
    perform,
    sample: {
      id: "search_84ce62e1b424b27fd0e90be9",
      asset_type: "stock",
      source: "reddit",
      requested_query: "Apple",
      requested_limit: 20,
      count: 1,
      results: [{ ticker: "AAPL", name: "Apple Inc." }],
    },
    outputFields: [
      { key: "id", label: "Result ID" },
      { key: "asset_type", label: "Asset Type" },
      { key: "source", label: "Sentiment Source" },
      { key: "requested_query", label: "Search Query" },
      { key: "requested_limit", label: "Result Limit", type: "integer" },
      { key: "count", label: "Result Count", type: "integer" },
      {
        key: "results",
        label: "Search Results",
        list: true,
        children: [
          { key: "ticker", label: "Stock Ticker" },
          { key: "symbol", label: "Crypto Symbol" },
          { key: "name", label: "Name" },
          { key: "company_name", label: "Company Name" },
        ],
      },
    ],
  },
});
