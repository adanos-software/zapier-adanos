# Use Adanos with Zapier

The Adanos Zapier integration adds stock and crypto market sentiment to Zaps.
It can trigger workflows from new asset mentions or daily trending assets and
can query sentiment, mentions, trending assets, market sentiment, comparisons,
and supported assets.

## Connect an Adanos account

1. Create or retrieve an API key at
   [adanos.com/register](https://adanos.com/register).
2. Add an Adanos step to a Zap.
3. Choose **Connect a new account**.
4. Paste the API key into Zapier's authentication window.
5. Add a short connection name, such as `Research` or `Production`.
6. Select **Yes, Continue to Adanos**.

The key is stored by Zapier as a secret and is sent to Adanos only through the
`X-API-Key` HTTPS header.

## Choose an asset type and source

- For stocks, select Reddit, X / FinTwit, Financial News, or Polymarket.
- For crypto, Adanos currently uses Reddit and does not show a source field.
- Enter standard symbols such as `AAPL`, `NVDA`, `BTC`, or `ETH`.
- For comparisons, enter 2-10 comma-separated symbols.

## Choose a lookback

The maximum historical lookback depends on the connected Adanos plan:

| Plan         | Maximum lookback |
| :----------- | ---------------: |
| Free         |          30 days |
| Hobby        |          90 days |
| Professional |         365 days |

Requests outside the connected plan's lookback return a clear validation error.

## Polling triggers

**New Asset Mention** returns the newest mentions first and uses stable source
identifiers for deduplication. Set the result limit high enough to cover the
number of mentions expected between Zap polls, up to 100.

**New Asset Mention** and **Get Asset Mentions** require an Adanos Professional
account because they return raw mention rows. Free and Hobby accounts can use
the aggregate sentiment, trending, market, comparison, and search steps.

**New Daily Trending Asset** emits each selected asset once per UTC date. It does
not fire repeatedly when an asset changes rank during the same day.

## Troubleshooting

### Invalid API key

Reconnect Adanos with a current key from the registration page. API keys are
case-sensitive and should not contain leading or trailing spaces.

### Rate limit reached

Zapier schedules a retry when Adanos returns a rate-limit response. Reduce the
number of polling Zaps or their result limits if the connected key repeatedly
exceeds its plan quota.

### Requested period is unavailable

Reduce **Lookback Days** to the maximum supported by the connected plan or to a
date range covered by the selected sentiment source.

### No trigger events

Confirm that the configured symbol is valid and has recent source activity.
Trigger setup performs an initial poll to establish Zapier's deduplication state;
only mentions or daily snapshots not seen after that poll trigger the Zap.

## Support

For API and integration support, email [contact@adanos.com](mailto:contact@adanos.com).
Include the Zap step name, asset type, source, and the error message, but never
send an API key by email.
