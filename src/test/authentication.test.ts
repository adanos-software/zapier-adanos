import nock from "nock";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import zapier from "zapier-platform-core";

import { periodStart } from "../client.js";
import App from "../index.js";

const appTester = zapier.createAppTester(App);
const apiKey = "sk_live_test_key";

beforeAll(() => nock.disableNetConnect());
afterEach(() => nock.cleanAll());

describe("authentication", () => {
  it("tests the API key through a low-cost production endpoint", async () => {
    nock("https://api.adanos.org", {
      reqheaders: { "X-API-Key": apiKey },
    })
      .get("/reddit/stocks/v1/trending")
      .query({ from: periodStart(1), limit: 1 })
      .reply(200, [{ ticker: "AAPL" }]);

    const result = await appTester(App.authentication.test, {
      authData: { api_key: apiKey, connection_name: "Research" },
    });

    expect(result).toEqual({ connected: true, result_count: 1 });
    expect(nock.isDone()).toBe(true);
  });

  it("asks users to reconnect an invalid API key", async () => {
    nock("https://api.adanos.org")
      .get("/reddit/stocks/v1/trending")
      .query(true)
      .reply(401, { detail: "Invalid API key." });

    await expect(
      appTester(App.authentication.test, {
        authData: { api_key: "invalid", connection_name: "Research" },
      }),
    ).rejects.toThrow("The Adanos API key is invalid");
  });

  it("turns rate limits into retryable Zapier errors", async () => {
    nock("https://api.adanos.org")
      .get("/reddit/stocks/v1/trending")
      .query(true)
      .reply(429, { detail: "Rate limit exceeded." }, { "Retry-After": "90" });

    await expect(
      appTester(App.authentication.test, {
        authData: { api_key: apiKey, connection_name: "Research" },
      }),
    ).rejects.toMatchObject({ name: "ThrottledError" });
  });
});
