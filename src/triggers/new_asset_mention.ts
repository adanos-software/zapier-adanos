import {
  defineInputFields,
  defineTrigger,
  type InferInputData,
  type PollingTriggerPerform,
} from "zapier-platform-core";

import {
  detailPath,
  getJson,
  mentionId,
  periodDays,
  periodStart,
  recordArray,
  requireSymbol,
  resultLimit,
  resolveAssetType,
  resolveSource,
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
  const response = await getJson<JsonRecord>(
    z,
    `${detailPath(bundle.inputData, symbol)}/mentions`,
    { from: periodStart(days), limit, offset: 0 },
  );

  return recordArray(response.results).map((mention) => ({
    ...mention,
    id: mentionId(mention, bundle.inputData, symbol),
    asset_type: resolveAssetType(bundle.inputData),
    source: resolveSource(bundle.inputData),
    symbol,
  }));
}) satisfies PollingTriggerPerform<InferInputData<typeof inputFields>>;

export default defineTrigger({
  key: "new_asset_mention",
  noun: "Asset Mention",
  display: {
    label: "New Asset Mention (Professional)",
    description:
      "Triggers when a new raw mention is found for a stock or crypto asset. Requires an Adanos Professional account.",
  },
  operation: {
    type: "polling",
    inputFields,
    perform,
    sample: {
      id: "mention_07119438497150692100729f",
      asset_type: "stock",
      source: "reddit",
      symbol: "AAPL",
      post_id: "post_123",
      subreddit: "stocks",
      author: "market_user",
      text_snippet: "AAPL sentiment remains constructive.",
      created_utc: "2026-07-22T08:30:00Z",
      upvotes: 42,
      sentiment_score: 0.55,
      sentiment_label: "positive",
    },
    outputFields: [
      { key: "id", label: "Mention ID", primary: true },
      { key: "asset_type", label: "Asset Type" },
      { key: "source", label: "Sentiment Source" },
      { key: "symbol", label: "Asset Symbol" },
      { key: "created_utc", label: "Created At", type: "datetime" },
      { key: "author", label: "Author" },
      { key: "text_snippet", label: "Text Snippet" },
      { key: "sentiment_score", label: "Sentiment Score", type: "number" },
      { key: "sentiment_label", label: "Sentiment Label" },
      { key: "upvotes", label: "Upvotes", type: "integer" },
      { key: "url", label: "URL" },
      { key: "subreddit", label: "Subreddit" },
      { key: "post_id", label: "Post ID" },
      { key: "comment_id", label: "Comment ID" },
      { key: "tweet_id", label: "Tweet ID" },
      { key: "article_id", label: "Article ID" },
      { key: "trade_id", label: "Trade ID" },
    ],
  },
});
