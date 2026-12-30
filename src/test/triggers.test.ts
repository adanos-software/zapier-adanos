import nock from "nock";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import zapier from "zapier-platform-core";

import { periodStart } from "../client.js";
import App from "../index.js";

const appTester = zapier.createAppTester(App);
const authData = {
  api_key: "sk_live_test_key",
  connection_name: "Research",
};

beforeAll(() => nock.disableNetConnect());
afterEach(() => {
  nock.cleanAll();
  vi.useRealTimers();
});

describe("polling triggers", () => {
  it("returns newest mentions with stable primary IDs", async () => {
    nock("https://api.adanos.org")
      .get("/x/stocks/v1/stock/TSLA/mentions")
      .query({ from: periodStart(7), limit: 20, offset: 0 })
      .reply(200, {
        ticker: "TSLA",
        count: 2,
        results: [
          {
            tweet_id: "tweet-2",
            created_utc: "2026-07-22T09:00:00Z",
            text_snippet: "Newer mention",
          },
          {
            tweet_id: "tweet-1",
            created_utc: "2026-07-22T08:00:00Z",
            text_snippet: "Older mention",
          },
        ],
      });

    const results = await appTester(
      App.triggers.new_asset_mention.operation.perform,
      {
        authData,
        inputData: {
          asset_type: "stock",
          source: "x",
          symbol: "tsla",
          days: 7,
          limit: 20,
        },
      },
    );

    expect(results).toHaveLength(2);
    expect(results[0]).toMatchObject({
      source: "x",
      symbol: "TSLA",
      tweet_id: "tweet-2",
    });
    expect(results[0].id).toMatch(/^mention_[a-f0-9]{24}$/);
    expect(results[0].id).not.toBe(results[1].id);
  });

  it("deduplicates trending assets by asset and UTC snapshot date", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-22T10:30:00Z"));

    nock("https://api.adanos.org")
      .get("/reddit/crypto/v1/trending")
      .query({ from: periodStart(7), limit: 2, offset: 0 })
      .reply(200, [
        { symbol: "BTC", name: "Bitcoin", buzz_score: 91.2 },
        { symbol: "ETH", name: "Ethereum", buzz_score: 84.1 },
      ]);

    const results = await appTester(
      App.triggers.daily_trending_asset.operation.perform,
      {
        authData,
        inputData: {
          asset_type: "crypto",
          source: "polymarket",
          days: 7,
          limit: 2,
        },
      },
    );

    expect(results).toHaveLength(2);
    expect(results[0]).toMatchObject({
      asset_type: "crypto",
      source: "reddit",
      symbol: "BTC",
      rank: 1,
      snapshot_date: "2026-07-22",
    });
    expect(results[0].id).not.toBe(results[1].id);
  });
});
