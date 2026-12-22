import assert from "node:assert/strict";
import test from "node:test";

import { handleNewsletter } from "../src/newsletter.js";

const configuredEnv = {
  SUPABASE_URL: "https://project.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  SUPABASE_SERVICE_ROLE_KEY: "sb_secret_test",
  RESEND_API_KEY: "re_test",
  RESEND_SEGMENT_ID: "segment-test",
  NEWSLETTER_FROM: "CapitalSense Brief <brief@capitalsense.trade>",
  NEWSLETTER_ADMIN_TOKEN: "admin-test-token",
};

const user = {
  id: "3fc272e2-69c0-42e4-9d1d-7982721be9be",
  email: "reader@example.com",
  user_metadata: { full_name: "Capital Sense" },
};

function jsonResponse(payload, status = 200) {
  return Response.json(payload, { status });
}

test("requires an authenticated CapitalSense account", async () => {
  const response = await handleNewsletter(
    new Request("https://capitalsense.trade/api/newsletter/status"),
    configuredEnv,
    "/api/newsletter/status",
  );
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error, "Sign in is required.");
});

test("records explicit consent and creates a Resend contact in the newsletter segment", async (context) => {
  const calls = [];
  context.mock.method(globalThis, "fetch", async (url, options = {}) => {
    calls.push({ url: String(url), options });
    if (String(url).endsWith("/auth/v1/user")) return jsonResponse(user);
    if (String(url).endsWith("/rest/v1/rpc/record_newsletter_preference")) {
      return jsonResponse({ user_id: user.id, email: user.email, status: "subscribed", source: "sign_in_checkbox" });
    }
    if (String(url) === "https://api.resend.com/contacts") return jsonResponse({ object: "contact", id: "contact-test" });
    if (String(url).includes("/rest/v1/newsletter_subscriptions?user_id=eq.")) return new Response(null, { status: 204 });
    throw new Error(`Unexpected request: ${url}`);
  });

  const response = await handleNewsletter(
    new Request("https://capitalsense.trade/api/newsletter/subscribe", {
      method: "POST",
      headers: { Authorization: "Bearer user-token", "Content-Type": "application/json" },
      body: JSON.stringify({ source: "sign_in_checkbox" }),
    }),
    configuredEnv,
    "/api/newsletter/subscribe",
  );

  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.preference.status, "subscribed");
  assert.equal(payload.preference.provider_sync_pending, false);

  const rpc = calls.find((call) => call.url.endsWith("/rest/v1/rpc/record_newsletter_preference"));
  assert.equal(JSON.parse(rpc.options.body).p_source, "sign_in_checkbox");
  const contact = calls.find((call) => call.url === "https://api.resend.com/contacts");
  assert.deepEqual(JSON.parse(contact.options.body).segments, [{ id: "segment-test" }]);
});

test("updates an existing Resend contact and keeps it in the newsletter segment", async (context) => {
  const urls = [];
  context.mock.method(globalThis, "fetch", async (url) => {
    urls.push(String(url));
    if (String(url).endsWith("/auth/v1/user")) return jsonResponse(user);
    if (String(url).endsWith("/rest/v1/rpc/record_newsletter_preference")) return jsonResponse({ user_id: user.id, email: user.email, status: "unsubscribed" });
    if (String(url) === "https://api.resend.com/contacts") return jsonResponse({ message: "Contact already exists" }, 409);
    if (String(url) === "https://api.resend.com/contacts/reader%40example.com") return jsonResponse({ object: "contact", id: "contact-test" });
    if (String(url) === "https://api.resend.com/contacts/reader%40example.com/segments/segment-test") return jsonResponse({ id: "segment-test" });
    if (String(url).includes("/rest/v1/newsletter_subscriptions?user_id=eq.")) return new Response(null, { status: 204 });
    throw new Error(`Unexpected request: ${url}`);
  });

  const response = await handleNewsletter(
    new Request("https://capitalsense.trade/api/newsletter/unsubscribe", { method: "POST", headers: { Authorization: "Bearer user-token" } }),
    configuredEnv,
    "/api/newsletter/unsubscribe",
  );

  assert.equal(response.status, 200);
  assert.ok(urls.includes("https://api.resend.com/contacts/reader%40example.com"));
  assert.ok(urls.includes("https://api.resend.com/contacts/reader%40example.com/segments/segment-test"));
});

test("rejects non-CapitalSense canonical links before creating a broadcast", async () => {
  const response = await handleNewsletter(
    new Request("https://capitalsense.trade/api/newsletter/admin/broadcast", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Newsletter-Admin": configuredEnv.NEWSLETTER_ADMIN_TOKEN },
      body: JSON.stringify({ subject: "Weekly note", bodyHtml: "<p>Useful note</p>", canonicalUrl: "https://example.com/post" }),
    }),
    configuredEnv,
    "/api/newsletter/admin/broadcast",
  );

  assert.equal(response.status, 400);
  assert.equal((await response.json()).error, "Use a valid CapitalSense Insights URL.");
});
