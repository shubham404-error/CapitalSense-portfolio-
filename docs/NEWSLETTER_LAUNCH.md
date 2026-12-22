# CapitalSense Brief launch and operating model

## Product promise

One useful email at a time. Every edition should help the reader notice a change, understand why it matters and check one action or assumption. It must not become a list of links, daily market noise or disguised product promotion.

Recommended launch frequency: one strong edition each week. Send an extra edition only when a rule, product change or market event materially changes a reader decision.

## Canonical publishing order

1. Publish the complete, sourced article at `capitalsense.trade/insights/<slug>/`.
2. Confirm the title, description, Article structured data, canonical URL, date, author, limitations and primary sources.
3. Send the CapitalSense Brief with one central idea, one practical check and a link to the canonical article.
4. Publish the Substack version with the CapitalSense source link.
5. Import the Medium draft and set its canonical URL to the CapitalSense article before publishing.
6. Post the shorter Reddit version only in a genuinely relevant community after reading its rules.

This order gives CapitalSense the original source and avoids asking search engines to choose between identical copies.

Run `npm run publication:kit -- path/to/article.md` to create Substack, Medium, Reddit and email drafts plus a publication checklist.

## Free launch stack

- Supabase is the consent ledger and subscriber source of truth.
- Resend Contacts and Broadcasts deliver the email and manage one-click unsubscribe. The current free marketing tier supports up to 1,000 contacts.
- Substack receives only explicitly opted-in contacts through the admin CSV export. Do not use unofficial private APIs.
- Medium receives a draft with `canonical_url` set to CapitalSense. Do not depend on its archived public API for launch operations.
- Reddit receives a short native post. Do not automate cross-posting or repeat the same promotional copy across communities.

Official references:

- Resend marketing email: https://resend.com/products/marketing-emails
- Resend contacts and unsubscribe: https://resend.com/features/audiences
- Resend acceptable use: https://resend.com/legal/acceptable-use
- Substack list imports: https://support.substack.com/hc/en-us/articles/360044079591-How-do-email-list-imports-work
- Medium archived API documentation: https://github.com/Medium/medium-api-docs
- Reddit developer terms: https://redditinc.com/policies/developer-terms

## Consent rules

- The sign-in checkbox stays unchecked by default.
- Signing in never implies newsletter consent.
- Store the consent time, source and consent copy version.
- Do not upload old contacts unless there is evidence that each person opted in.
- Every email includes the Resend unsubscribe URL.
- Account unsubscribe updates Supabase and Resend.
- A signed Resend `contact.updated` webhook updates Supabase after an email-link unsubscribe.
- Retain unsubscribe status to prevent accidental re-addition.

## One-time setup

1. Run `supabase/migrations/202611180001_capitalsense_newsletter.sql` in the existing CapitalSense Supabase project.
2. Create a free Resend account and verify `capitalsense.trade` with the DNS records Resend provides.
3. Create a segment named `CapitalSense Brief` and copy its identifier to `RESEND_SEGMENT_ID` in `cloudflare/gateway/wrangler.jsonc`.
4. Create a Resend sending API key.
5. Create a Resend webhook for `contact.updated` pointing to `https://capitalsense.trade/api/newsletter/webhook`.
6. Add Worker secrets with `wrangler secret put`: `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `RESEND_WEBHOOK_SECRET` and a long random `NEWSLETTER_ADMIN_TOKEN`.
7. Change `NEWSLETTER_FROM` only after the sending domain is verified.
8. Deploy the landing Worker, then deploy the gateway Worker.
9. Test with two real accounts: subscribe one and unsubscribe the other through the email link. Confirm both Supabase and Resend match.

## Editorial quality gate

Every edition must answer:

- What changed or what common belief needs examination?
- What evidence supports the claim?
- What would make the claim wrong or incomplete?
- Which decision can this change?
- What should the reader check next?
- Is the date and freshness of every external fact visible?
- Does the copy avoid advice, guaranteed outcomes and urgency theatre?

## Metrics that matter

Track active opt-ins, unsubscribe rate, delivery failures, canonical article visits and one meaningful downstream action. Do not optimise for opens alone because privacy features make that metric unreliable. Useful downstream actions include starting a plan review, saving a research note, comparing an assumption or returning for the next issue.

Review after the first four editions. Keep topics that lead to useful actions. Merge or stop formats that produce clicks without helping a decision.
