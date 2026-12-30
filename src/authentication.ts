import type { ZObject, Bundle, Authentication } from "zapier-platform-core";

import { periodStart } from "./client.js";
import { API_BASE_URL } from "./constants.js";

const test = async (z: ZObject, bundle: Bundle) => {
  const response = await z.request({
    method: "GET",
    url: `${API_BASE_URL}/reddit/stocks/v1/trending`,
    params: { from: periodStart(1), limit: 1 },
  });

  return {
    connected: true,
    result_count: Array.isArray(response.data) ? response.data.length : 0,
  };
};

export default {
  type: "custom",
  fields: [
    {
      key: "api_key",
      label: "API Key",
      type: "password",
      required: true,
      helpText:
        "Create or copy your key from the [Adanos dashboard](https://adanos.com/register).",
    },
    {
      key: "connection_name",
      label: "Connection Name",
      type: "string",
      required: true,
      helpText:
        "Add a short non-secret label to distinguish this key, such as Research or Production. See the [connection guide](https://github.com/adanos-software/zapier-adanos/blob/main/docs/SUPPORT.md#connect-an-adanos-account).",
    },
  ],
  test,
  connectionLabel: "{{connection_name}}",
} satisfies Authentication;
