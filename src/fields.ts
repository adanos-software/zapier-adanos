import {
  defineInputField,
  type InputFieldFunction,
} from "zapier-platform-core";

import { DEFAULT_DAYS, DEFAULT_LIMIT } from "./constants.js";

export const assetTypeField = defineInputField({
  key: "asset_type",
  label: "Asset Type",
  type: "string",
  required: true,
  choices: {
    stock: "Stock",
    crypto: "Crypto",
  },
  default: "stock",
  altersDynamicFields: true,
  helpText: "Choose whether this step queries stocks or crypto assets.",
});

export const sourceField = defineInputField({
  key: "source",
  label: "Sentiment Source",
  type: "string",
  required: true,
  choices: {
    reddit: "Reddit",
    x: "X / FinTwit",
    news: "Financial News",
    polymarket: "Polymarket",
  },
  default: "reddit",
  helpText: "Choose the stock sentiment source.",
});

export const sourceFieldForAssetType: InputFieldFunction = (_z, bundle) =>
  bundle.inputData.asset_type === "crypto" ? [] : [sourceField];

export const symbolField = defineInputField({
  key: "symbol",
  label: "Ticker or Symbol",
  type: "string",
  required: true,
  helpText: "Enter a stock ticker such as AAPL or a crypto symbol such as BTC.",
});

export const daysField = defineInputField({
  key: "days",
  label: "Lookback Days",
  type: "integer",
  required: true,
  default: String(DEFAULT_DAYS),
  helpText:
    "Use 1-30 days on Free, up to 90 on Hobby, or up to 365 on Professional.",
});

export const limitField = defineInputField({
  key: "limit",
  label: "Result Limit",
  type: "integer",
  required: true,
  default: String(DEFAULT_LIMIT),
  helpText: "Return between 1 and 100 records.",
});
