const specUrl =
  process.env.ADANOS_OPENAPI_URL ?? "https://api.adanos.org/openapi.json";
const response = await fetch(specUrl);
if (!response.ok) {
  throw new Error(`Failed to load ${specUrl}: HTTP ${response.status}`);
}

const spec = await response.json();
const paths = spec.paths ?? {};
const requiredSuffixes = [
  "stock/{ticker}",
  "stock/{ticker}/mentions",
  "trending",
  "market-sentiment",
  "compare",
  "search",
];

for (const source of ["reddit", "x", "news", "polymarket"]) {
  for (const suffix of requiredSuffixes) {
    const path = `/${source}/stocks/v1/${suffix}`;
    if (!paths[path]?.get) {
      throw new Error(`Missing required GET endpoint: ${path}`);
    }
  }
}

for (const suffix of [
  "token/{symbol}",
  "token/{symbol}/mentions",
  "trending",
  "market-sentiment",
  "compare",
  "search",
]) {
  const path = `/reddit/crypto/v1/${suffix}`;
  if (!paths[path]?.get) {
    throw new Error(`Missing required GET endpoint: ${path}`);
  }
}

function parameterNames(path) {
  return new Set(
    (paths[path]?.get?.parameters ?? []).map((parameter) => parameter.name),
  );
}

for (const [path, parameters] of [
  ["/reddit/stocks/v1/stock/{ticker}/mentions", ["from", "limit", "offset"]],
  ["/reddit/crypto/v1/token/{symbol}/mentions", ["from", "limit", "offset"]],
  ["/reddit/stocks/v1/compare", ["from", "tickers"]],
  ["/reddit/crypto/v1/compare", ["from", "symbols"]],
  ["/reddit/stocks/v1/search", ["q", "limit"]],
  ["/reddit/crypto/v1/search", ["q", "limit"]],
]) {
  const available = parameterNames(path);
  for (const parameter of parameters) {
    if (!available.has(parameter)) {
      throw new Error(`Missing ${parameter} parameter on ${path}`);
    }
  }
}

for (const path of [
  "/reddit/stocks/v1/stock/{ticker}/mentions",
  "/reddit/crypto/v1/token/{symbol}/mentions",
]) {
  const description = paths[path]?.get?.responses?.["403"]?.description ?? "";
  if (!description.includes("needs the Professional plan")) {
    throw new Error(`Raw mentions plan requirement missing from ${path}`);
  }
}

const apiKey = spec.components?.securitySchemes?.ApiKeyAuth;
if (
  apiKey?.type !== "apiKey" ||
  apiKey?.in !== "header" ||
  apiKey?.name !== "X-API-Key"
) {
  throw new Error("ApiKeyAuth must use the X-API-Key header");
}

console.log(
  `Verified Adanos OpenAPI ${spec.info?.version ?? "unknown"} for Zapier.`,
);
