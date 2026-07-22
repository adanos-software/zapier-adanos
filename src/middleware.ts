import type { ZObject, Bundle, Authentication } from "zapier-platform-core";

function errorDetail(data: unknown, fallback: string): string {
  if (!data || typeof data !== "object" || !("detail" in data)) {
    return fallback;
  }

  const detail = (data as { detail: unknown }).detail;
  if (typeof detail === "string") {
    return detail;
  }
  if (detail && typeof detail === "object" && "message" in detail) {
    return String((detail as { message: unknown }).message);
  }
  if (Array.isArray(detail)) {
    return detail
      .map((item) =>
        item && typeof item === "object" && "msg" in item
          ? String((item as { msg: unknown }).msg)
          : String(item),
      )
      .join("; ");
  }
  return fallback;
}

const handleBadResponses = (response, z: ZObject, bundle: Bundle) => {
  if (response.status === 401) {
    throw new z.errors.ExpiredAuthError(
      "The Adanos API key is invalid. Reconnect Adanos with a current API key.",
    );
  }

  if (response.status === 429) {
    const retryAfter = Number(response.headers?.["retry-after"]);
    throw new z.errors.ThrottledError(
      "The Adanos rate limit was reached. Zapier will retry this request.",
      Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 60,
    );
  }

  if (response.status >= 400) {
    const fallback = `Adanos returned HTTP ${response.status}.`;
    throw new z.errors.Error(
      errorDetail(response.data, fallback),
      "AdanosApiError",
      response.status,
    );
  }

  return response;
};

const includeApiKey = (request, z: ZObject, bundle: Bundle) => {
  if (bundle.authData.api_key) {
    request.headers = request.headers || {};
    request.headers["X-API-Key"] = bundle.authData.api_key;
  }
  request.headers = request.headers || {};
  request.headers.Accept = "application/json";
  request.skipThrowForStatus = true;

  return request;
};

export const befores = [includeApiKey];

export const afters = [handleBadResponses];
