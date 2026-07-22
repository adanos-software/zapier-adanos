import zapier, { defineApp } from "zapier-platform-core";

import packageJson from "../package.json" with { type: "json" };

import authentication from "./authentication.js";
import { befores, afters } from "./middleware.js";

import compareAssets from "./creates/compare_assets.js";
import getAssetMentions from "./creates/get_asset_mentions.js";
import getAssetSentiment from "./creates/get_asset_sentiment.js";
import getMarketSentiment from "./creates/get_market_sentiment.js";
import getTrendingAssets from "./creates/get_trending_assets.js";
import searchAssets from "./creates/search_assets.js";
import dailyTrendingAsset from "./triggers/daily_trending_asset.js";
import newAssetMention from "./triggers/new_asset_mention.js";

export default defineApp({
  version: packageJson.version,
  platformVersion: zapier.version,

  authentication,
  beforeRequest: [...befores],
  afterResponse: [...afters],
  flags: {
    cleanInputData: false,
  },

  triggers: {
    [newAssetMention.key]: newAssetMention,
    [dailyTrendingAsset.key]: dailyTrendingAsset,
  },

  creates: {
    [getAssetSentiment.key]: getAssetSentiment,
    [getAssetMentions.key]: getAssetMentions,
    [getTrendingAssets.key]: getTrendingAssets,
    [getMarketSentiment.key]: getMarketSentiment,
    [compareAssets.key]: compareAssets,
    [searchAssets.key]: searchAssets,
  },
});
