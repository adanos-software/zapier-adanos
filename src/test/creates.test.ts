import nock from "nock";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import zapier from "zapier-platform-core";

import { periodStart } from "../client.js";
import App from "../index.js";

const appTester = zapier.createAppTester(App);
const authData = {
  api_key: "sk_live_test_key",
  connection_name: "Research",
};

beforeAll(() => nock.disableNetConnect());
afterEach(() => nock.cleanAll());

describe("actions", () => {
  it("gets stock sentiment from the selected source", async () => {
    nock("https://api.adanos.org", {
      reqheaders: { "X-API-Key": authData.api_key },
    })
      .get("/news/stocks/v1/stock/NVDA")
      .query({ from: periodStart(7) })
      .reply(200, { ticker: "NVDA", buzz_score: 82.5 });

    const result = await appTester(
      App.creates.get_asset_sentiment.operation.perform,
      {
        authData,
        inputData: {
          asset_type: "stock",
          source: "news",
          symbol: "nvda",
          days: 7,
        },
      },
    );

    expect(result).toMatchObject({
      asset_type: "stock",
      source: "news",
      symbol: "NVDA",
      ticker: "NVDA",
      buzz_score: 82.5,
    });
  });

  it("gets paged crypto mentions", async () => {
    nock("https://api.adanos.org")
      .get("/reddit/crypto/v1/token/BTC/mentions")
      .query({ from: periodStart(30), limit: 50, offset: 0 })
      .reply(200, {
        symbol: "BTC",
        period_days: 30,
        count: 1,
        results: [{ post_id: "post-1", text_snippet: "BTC mention" }],
      });

    const result = await appTester(
      App.creates.get_asset_mentions.operation.perform,
      {
        authData,
        inputData: {
          asset_type: "crypto",
          source: "x",
          symbol: "btc",
          days: 30,
          limit: 50,
        },
      },
    );

    expect(result).toMatchObject({
      asset_type: "crypto",
      source: "reddit",
      symbol: "BTC",
      count: 1,
    });
  });

  it("gets trending assets as line items", async () => {
    nock("https://api.adanos.org")
      .get("/x/stocks/v1/trending")
      .query({ from: periodStart(7), limit: 10, offset: 0 })
      .reply(200, [{ ticker: "AAPL" }, { ticker: "NVDA" }]);

    const result = await appTester(
      App.creates.get_trending_assets.operation.perform,
      {
        authData,
        inputData: {
          asset_type: "stock",
          source: "x",
          days: 7,
          limit: 10,
        },
      },
    );

    expect(result.count).toBe(2);
    expect(result.results).toHaveLength(2);
  });

  it("gets aggregate market sentiment", async () => {
    nock("https://api.adanos.org")
      .get("/polymarket/stocks/v1/market-sentiment")
      .query({ from: periodStart(14) })
      .reply(200, { sentiment_score: 0.25, active_tickers: 12 });

    const result = await appTester(
      App.creates.get_market_sentiment.operation.perform,
      {
        authData,
        inputData: {
          asset_type: "stock",
          source: "polymarket",
          days: 14,
        },
      },
    );

    expect(result).toMatchObject({
      source: "polymarket",
      sentiment_score: 0.25,
      active_tickers: 12,
    });
  });

  it("uses the crypto compare parameter", async () => {
    nock("https://api.adanos.org")
      .get("/reddit/crypto/v1/compare")
      .query({ from: periodStart(7), symbols: "BTC,ETH" })
      .reply(200, { period_days: 7, results: [{ symbol: "BTC" }] });

    const result = await appTester(
      App.creates.compare_assets.operation.perform,
      {
        authData,
        inputData: {
          asset_type: "crypto",
          source: "news",
          symbols: "btc, eth",
          days: 7,
        },
      },
    );

    expect(result).toMatchObject({
      source: "reddit",
      requested_symbols: "BTC,ETH",
    });
  });

  it("rejects invalid comparison input before making a request", async () => {
    await expect(
      appTester(App.creates.compare_assets.operation.perform, {
        authData,
        inputData: {
          asset_type: "stock",
          source: "reddit",
          symbols: "AAPL",
          days: 7,
        },
      }),
    ).rejects.toThrow("Enter between 2 and 10");
  });

  it("searches assets through the selected source", async () => {
    nock("https://api.adanos.org")
      .get("/news/stocks/v1/search")
      .query({ q: "Apple", limit: 20 })
      .reply(200, {
        query: "Apple",
        count: 1,
        results: [{ ticker: "AAPL", company_name: "Apple Inc." }],
      });

    const result = await appTester(
      App.creates.search_assets.operation.perform,
      {
        authData,
        inputData: {
          asset_type: "stock",
          source: "news",
          query: "Apple",
          limit: 20,
        },
      },
    );

    expect(result).toMatchObject({ count: 1, requested_query: "Apple" });
  });
});
