import assert from "node:assert/strict";
import test from "node:test";

import gateway from "../src/index.js";

function service(name) {
  return {
    async fetch(request) {
      return Response.json({ name, url: request.url });
    },
  };
}

const env = {
  LANDING: service("landing"),
  STRIDE: service("stride"),
  PAISAAN: service("paisaan"),
  BHAVCHECK: service("bhavcheck"),
};

test("routes the landing site and product path boundaries", async () => {
  for (const [path, expected] of [
    ["/", "landing"],
    ["/products/", "landing"],
    ["/stride/", "stride"],
    ["/paisaan/goals/", "paisaan"],
    ["/bhavcheck/screener/", "bhavcheck"],
    ["/stride-test/", "landing"],
  ]) {
    const response = await gateway.fetch(new Request(`https://capitalsense.trade${path}`), env);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).name, expected);
  }
});

test("delegates exact product roots and preserves the query string", async () => {
  const response = await gateway.fetch(new Request("https://capitalsense.trade/stride?from=home"), env);
  assert.equal(response.status, 200);
  const payload = await response.json();
  assert.equal(payload.name, "stride");
  assert.equal(payload.url, "https://capitalsense.trade/stride?from=home");
});

test("preserves legacy Intelligence paths when redirecting to BhavCheck", async () => {
  const root = await gateway.fetch(new Request("https://capitalsense.trade/intelligence?from=bookmark"), env);
  assert.equal(root.status, 308);
  assert.equal(root.headers.get("location"), "https://capitalsense.trade/bhavcheck/?from=bookmark");

  const nested = await gateway.fetch(new Request("https://capitalsense.trade/intelligence/screener/?view=leaders"), env);
  assert.equal(nested.status, 308);
  assert.equal(nested.headers.get("location"), "https://capitalsense.trade/bhavcheck/screener/?view=leaders");
});

test("sends the duplicate ecosystem page to products", async () => {
  const response = await gateway.fetch(new Request("https://capitalsense.trade/ecosystem/?from=bookmark"), env);
  assert.equal(response.status, 308);
  assert.equal(response.headers.get("location"), "https://capitalsense.trade/products/?from=bookmark");
});

test("returns an explicit failure when a product binding is unavailable", async () => {
  const response = await gateway.fetch(new Request("https://capitalsense.trade/paisaan/"), { ...env, PAISAAN: undefined });
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("retry-after"), "30");
  assert.equal((await response.json()).service, "paisaan");
});

test("publishes a no-store platform health contract", async () => {
  const response = await gateway.fetch(new Request("https://capitalsense.trade/api/platform-health"), { ...env, DEPLOYMENT_VERSION: "launch-42" });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.deepEqual((await response.json()).bindings, { landing: true, stride: true, paisaan: true, bhavcheck: true });
});

test("reports degraded health when a service binding is missing", async () => {
  const response = await gateway.fetch(new Request("https://capitalsense.trade/health"), { ...env, STRIDE: undefined });
  assert.equal(response.status, 503);
  const payload = await response.json();
  assert.equal(payload.status, "degraded");
  assert.equal(payload.bindings.stride, false);
});

test("converts a service exception into a retryable boundary", async () => {
  const response = await gateway.fetch(new Request("https://capitalsense.trade/bhavcheck/"), {
    ...env,
    BHAVCHECK: { fetch() { throw new Error("provider exploded"); } },
  });
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("retry-after"), "30");
  assert.equal((await response.json()).status, "unavailable");
});

test("forwards a stable client key to service-bound applications", async () => {
  let forwarded;
  const response = await gateway.fetch(new Request("https://capitalsense.trade/bhavcheck/", {
    headers: { "CF-Connecting-IP": "203.0.113.42" },
  }), {
    ...env,
    BHAVCHECK: { fetch(request) { forwarded = request.headers.get("X-CapitalSense-Client-Key"); return new Response("ok"); } },
  });
  assert.equal(response.status, 200);
  assert.equal(forwarded, "203.0.113.42");
});

test("keeps newsletter APIs at the gateway and fails closed before configuration", async () => {
  const response = await gateway.fetch(new Request("https://capitalsense.trade/api/newsletter/status"), env);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, "Newsletter storage is not configured yet.");
});

test("direct client links still resolve and carry a noindex header", async () => {
  for (const path of ["/paisaan/", "/paisaan/goals/"]) {
    const response = await gateway.fetch(new Request("https://capitalsense.trade" + path), env);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).name, "paisaan");
    assert.match(response.headers.get("X-Robots-Tag"), /noindex/);
  }
  const home = await gateway.fetch(new Request("https://capitalsense.trade/"), env);
  assert.equal(home.headers.get("X-Robots-Tag"), null);
});
