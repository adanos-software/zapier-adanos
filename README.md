# Adanos for Zapier

Official Zapier integration for [Adanos Market Sentiment](https://adanos.com/).
Use stock and crypto sentiment from Reddit, X / FinTwit, financial news, and
Polymarket in automated workflows.

## Available steps

### Triggers

| Trigger                  | Description                                               |
| :----------------------- | :-------------------------------------------------------- |
| New Asset Mention        | Polls for new raw mentions. Requires Adanos Professional. |
| New Daily Trending Asset | Emits each selected trending asset once per UTC day.      |

### Actions

| Action               | Description                                              |
| :------------------- | :------------------------------------------------------- |
| Get Asset Sentiment  | Returns sentiment details for one stock or crypto asset. |
| Get Asset Mentions   | Returns raw mentions. Requires Adanos Professional.      |
| Get Trending Assets  | Returns the highest-buzz assets as line items.           |
| Get Market Sentiment | Returns an aggregate market sentiment snapshot.          |
| Compare Assets       | Compares sentiment for 2-10 stocks or crypto assets.     |
| Search Assets        | Searches supported tickers, symbols, names, and aliases. |

Stock steps display a source selector for Reddit, X / FinTwit, financial news,
and Polymarket. Crypto steps use Reddit and do not display that field.

Raw mention rows are available only on the Adanos Professional plan. This
applies to **New Asset Mention** and **Get Asset Mentions**. All other included
steps can be used with Free, subject to its quota and lookback limits.

## Authentication

Each user connects their own Adanos API key. The integration sends the key only
in the `X-API-Key` header to `https://api.adanos.org`.

Create an API key at [adanos.com/register](https://adanos.com/register).

## Adanos plans

| Plan         | Monthly requests | Historical lookback |
| :----------- | ---------------: | ------------------: |
| Free         |              250 |             30 days |
| Hobby        |          250,000 |             90 days |
| Professional |        2,500,000 |            365 days |

Polling frequency is controlled by the user's Zapier plan. Every poll and every
action execution consumes Adanos API requests from the connected key's quota.

## Development

Zapier Platform runs integrations on Node.js 22.

```bash
nvm use
npm ci
npm test
npm run build
npm run verify:openapi
npx --yes zapier-platform-cli@19.0.0 validate --without-style
```

The OpenAPI verification checks the production API for every endpoint and query
parameter used by the integration. Unit tests mock HTTPS requests and verify
authentication, error handling, routing, input normalization, and polling IDs.

## Deployment

Deployment requires an administrator of the Adanos Zapier integration:

```bash
npx --yes zapier-platform-cli@19.0.0 login
npx --yes zapier-platform-cli@19.0.0 register "Adanos"
npx --yes zapier-platform-cli@19.0.0 push
```

See [docs/PUBLISHING.md](docs/PUBLISHING.md) for the complete marketplace review
checklist and [docs/SUPPORT.md](docs/SUPPORT.md) for user-facing setup and
troubleshooting guidance.

## Resources

- [Adanos API documentation](https://api.adanos.org/docs)
- [Adanos OpenAPI specification](https://api.adanos.org/openapi.json)
- [Zapier Platform documentation](https://docs.zapier.com/platform)
- [Support](mailto:contact@adanos.com)

## License

[MIT](LICENSE)
