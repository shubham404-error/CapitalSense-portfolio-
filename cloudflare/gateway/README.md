# CapitalSense gateway

This Worker is the only service that should own the `capitalsense.trade` custom domain. It forwards the unchanged request to independently deployed Workers through service bindings:

- `/` and all landing-site routes → `capitalsense-landing`
- `/stride/` → `capitalsense-stride`
- `/paisaan/` → `capitalsense-paisaan`
- `/bhavcheck/` → `capitalsense-bhavcheck`

## Health and failure boundary

`/health` and `/api/platform-health` expose a no-store gateway and binding
health contract. The gateway applies shared security headers to every response.
If a binding is missing or a product Worker throws, it returns a structured,
retryable `503` with `Retry-After: 30`.

Set `DEPLOYMENT_VERSION` to the release identifier in the production workflow
so the health response can be tied to the release record.

Legacy `/intelligence/*` URLs redirect permanently to the equivalent `/bhavcheck/*` path.
Legacy `/paisaan/mutual-funds/*` URLs redirect permanently to `/stride/`, which now owns the mutual-fund research journey.

Deploy the four product Workers before deploying this gateway. After staging acceptance, attach `capitalsense.trade` to this Worker as a Custom Domain and redirect `www.capitalsense.trade` to the apex domain.

The future shared IPO service will be added as a separate binding when its ingestion, validation, storage, and stale-data behavior are implemented. It is intentionally not routed to Paisaan as a temporary shortcut.

## Newsletter service

The gateway owns the authenticated newsletter API. Apply `supabase/migrations/202611180001_capitalsense_newsletter.sql`, create a Resend segment named `CapitalSense Brief`, verify `capitalsense.trade` in Resend and configure these Worker secrets:

- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY`
- `RESEND_WEBHOOK_SECRET`
- `NEWSLETTER_ADMIN_TOKEN`

Set `RESEND_SEGMENT_ID` and `NEWSLETTER_FROM` in `wrangler.jsonc`. Register `https://capitalsense.trade/api/newsletter/webhook` for Resend `contact.updated` events so one-click email unsubscribes are reflected in Supabase. Never place any secret in `wrangler.jsonc` or the browser bundle.

The private `/newsletter/admin/` page can list subscribers, export explicit opt-ins for Substack and create Resend broadcasts. Generate channel-specific editorial drafts with `npm run publication:kit -- path/to/article.md`. CapitalSense must publish the canonical article first. Medium should use that canonical URL, while Reddit should use the shorter native draft and follow each community's rules.
