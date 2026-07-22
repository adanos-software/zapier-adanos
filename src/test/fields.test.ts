import { describe, expect, it } from "vitest";
import zapier from "zapier-platform-core";
import type { ZObject } from "zapier-platform-core";

import { sourceFieldForAssetType } from "../fields.js";

const z = zapier as unknown as ZObject;

async function sourceFields(assetType: "stock" | "crypto") {
  const bundle = {
    inputData: { asset_type: assetType },
  } as unknown as Parameters<typeof sourceFieldForAssetType>[1];

  return sourceFieldForAssetType(z, bundle);
}

describe("dynamic input fields", () => {
  it("shows stock sources and hides them for crypto", async () => {
    await expect(sourceFields("crypto")).resolves.toEqual([]);
    await expect(sourceFields("stock")).resolves.toMatchObject([
      { key: "source", required: true, default: "reddit" },
    ]);
  });
});
