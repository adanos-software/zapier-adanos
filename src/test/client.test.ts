import { describe, expect, it, vi } from "vitest";
import zapier from "zapier-platform-core";
import type { ZObject } from "zapier-platform-core";

import {
  basePath,
  detailPath,
  mentionId,
  normalizeSymbol,
  parseSymbols,
  periodDays,
  periodStart,
  resultLimit,
  resolveSource,
} from "../client.js";

const z = zapier as unknown as ZObject;

describe("client helpers", () => {
  it("normalizes asset paths and forces crypto to Reddit", () => {
    expect(basePath({ asset_type: "stock", source: "news" })).toBe(
      "/news/stocks/v1",
    );
    expect(basePath({ asset_type: "crypto", source: "polymarket" })).toBe(
      "/reddit/crypto/v1",
    );
    expect(detailPath({ asset_type: "crypto" }, "BTC")).toBe(
      "/reddit/crypto/v1/token/BTC",
    );
    expect(resolveSource({ asset_type: "crypto", source: "x" })).toBe("reddit");
  });

  it("normalizes and deduplicates comma-separated symbols", () => {
    expect(normalizeSymbol(" $aapl ")).toBe("AAPL");
    expect(parseSymbols("aapl, NVDA, $AAPL, ,msft")).toEqual([
      "AAPL",
      "NVDA",
      "MSFT",
    ]);
  });

  it("starts a window on the first UTC day, today included", () => {
    vi.useFakeTimers({ now: new Date("2026-03-01T00:30:00Z") });
    expect(periodStart(1)).toBe("2026-03-01");
    expect(periodStart(7)).toBe("2026-02-23");
    vi.useRealTimers();
  });

  it("uses safe defaults only for omitted numeric inputs", () => {
    expect(periodDays(z, 30)).toBe(30);
    expect(periodDays(z, undefined)).toBe(7);
    expect(resultLimit(z, 100)).toBe(100);
    expect(resultLimit(z, undefined)).toBe(20);
    expect(() => periodDays(z, 999)).toThrow(
      "Lookback Days must be an integer between 1 and 365",
    );
    expect(() => resultLimit(z, 0)).toThrow(
      "Result Limit must be an integer between 1 and 100",
    );
  });

  it("generates stable, source-aware mention IDs", () => {
    const mention = {
      post_id: "post-1",
      comment_id: "comment-2",
      created_utc: "2026-07-22T08:00:00Z",
    };
    const first = mentionId(
      mention,
      { asset_type: "stock", source: "reddit" },
      "AAPL",
    );
    const second = mentionId(
      { ...mention, text_snippet: "Edited text must not change a strong ID" },
      { asset_type: "stock", source: "reddit" },
      "AAPL",
    );
    const otherSource = mentionId(
      mention,
      { asset_type: "stock", source: "news" },
      "AAPL",
    );

    expect(first).toBe(second);
    expect(first).not.toBe(otherSource);
  });
});
