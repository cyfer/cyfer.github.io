# Sheep Gate website measurement

Use https://cyfertek.com/sheepgate/?utm_source=instagram and substitute facebook, youtube or tiktok for the other channels. Keep source names lowercase. Unknown sources count as untagged. Links from the corporate card carry the channel or cyfertek. Opening #support directly skips the landing view.

From this directory, with Wrangler authenticated to Cyfertek, run

    wrangler d1 execute sheepgate-counts --remote --command "$(cat report.sql)" --json

Daily UTC page loads and outbound link activations are counts, not unique visitors, completed store visits or installs. Report direct corporate card clicks separately. Privacy signals, blockers and failed requests can lower counts. Repeated clicks, copied links and automated requests can inflate them. The origin check limits browser submissions but cannot authenticate public traffic. Do not rely on these totals for billing.

The client sends a fixed event and source only. No cookie, visitor ID, URL parameters or referrer are sent with the count. Cloudflare processes network requests. Worker observability is disabled. D1 stores a day, source, event and cumulative count per key. No public read route. There is no link to mobile analytics.

For redeployment use Wrangler 4 from this folder. The database already exists. The schema is idempotent. Validate with npm test from the repository root before wrangler deploy. The four social SVGs use Simple Icons 16.41.0.
