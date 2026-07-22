# Zapier Marketplace Publishing

This checklist tracks the non-code requirements for submitting Adanos to the
Zapier App Directory.

## Listing details

| Field             | Value                                                                                                             |
| :---------------- | :---------------------------------------------------------------------------------------------------------------- |
| App name          | Adanos                                                                                                            |
| Description       | Adanos is a market sentiment API for stocks and crypto using Reddit, X / FinTwit, financial news, and Polymarket. |
| Homepage          | [adanos.org](https://adanos.org/)                                                                                 |
| Category          | Business Intelligence / Analytics                                                                                 |
| Primary color     | `#C76745`                                                                                                         |
| Logo              | `assets/adanos-icon-512.png`                                                                                      |
| Intended audience | Adanos customers and developers using market sentiment in automated workflows                                     |
| Owner role        | Employee                                                                                                          |

The PNG logo is square, transparent, 512x512 pixels, and contains no text.

## Initial deployment

1. Authenticate the CLI with the Zapier account that will own the integration:

   ```bash
   npx --yes zapier-platform-cli@19.0.0 login
   ```

2. Register and upload the integration:

   ```bash
   npx --yes zapier-platform-cli@19.0.0 register "Adanos"
   npx --yes zapier-platform-cli@19.0.0 push
   ```

3. Open the integration at [developer.zapier.com](https://developer.zapier.com/)
   and complete every listing field above.
4. Add an administrator whose email address ends in `@adanos.org`.

## Review account

Before submission, provision a non-expiring account for
`integration-testing@zapier.com` with access to every supported endpoint. The
account must be on the Professional plan because the raw asset mention trigger
and action require Professional access. It must not use a trial quota. Supply
its API key only through Zapier's private review form, never in this repository
or an issue.

## Functional review

Create and retain enabled test Zaps for all eight steps using the Professional
review account:

- New Asset Mention
- New Daily Trending Asset
- Get Asset Sentiment
- Get Asset Mentions
- Get Trending Assets
- Get Market Sentiment
- Compare Assets
- Search Assets

Each test Zap must have at least one successful run in Zap History. Test both a
stock source and the Reddit crypto route across the set. Do not delete these
runs before or during review.

## Documentation and support

- Publish the contents of `docs/SUPPORT.md` as a stable article on an Adanos
  domain.
- Link the [production API reference](https://api.adanos.org/docs).
- Use `contact@adanos.org` as the support contact.
- State clearly that each user connects an individual Adanos API key and that
  API usage counts toward that key's plan limits.

## Submission

1. Run Zapier's version validation and resolve every error and publishing task.
2. Confirm the integration uses only production HTTPS endpoints.
3. Confirm no credential appears in action or trigger fields.
4. Submit the integration from the Publish page in Zapier Developer Platform.
5. Keep the integration private until Zapier approves it for public beta.
