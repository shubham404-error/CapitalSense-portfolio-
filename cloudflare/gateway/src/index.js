import { handleNewsletter } from "./newsletter.js";

const products = [
  { path: "/stride", binding: "STRIDE" },
  { path: "/paisaan", binding: "PAISAAN" },
  { path: "/bhavcheck", binding: "BHAVCHECK" },
];

const securityHeaders = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(self), microphone=(), geolocation=()",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
};

function secure(response) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(securityHeaders)) headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function unavailable(service) {
  return new Response(JSON.stringify({
    status: "unavailable",
    service,
    message: "This CapitalSense product is temporarily unavailable. Please retry shortly.",
  }), {
    status: 503,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Retry-After": "30" },
  });
}

function requestForService(request) {
  const headers = new Headers(request.headers);
  const clientKey = headers.get("CF-Connecting-IP") || headers.get("CF-Ray") || "gateway-client";
  headers.set("X-CapitalSense-Client-Key", clientKey);
  return new Request(request, { headers });
}

function platformHealth(env) {
  const bindings = {
    landing: Boolean(env.LANDING),
    stride: Boolean(env.STRIDE),
    paisaan: Boolean(env.PAISAAN),
    bhavcheck: Boolean(env.BHAVCHECK),
  };
  const healthy = Object.values(bindings).every(Boolean);
  return Response.json({
    status: healthy ? "ok" : "degraded",
    service: "capitalsense-gateway",
    release: env.DEPLOYMENT_VERSION || "unversioned",
    checkedAt: new Date().toISOString(),
    bindings,
  }, { status: healthy ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}

function legacyBhavCheckRedirect(request, pathname) {
  const destination = new URL(request.url);
  const suffix = pathname.slice("/intelligence".length);
  destination.pathname = `/bhavcheck${suffix || "/"}`;
  return Response.redirect(destination, 308);
}

function movedMutualFundsRedirect(request) {
  const destination = new URL(request.url);
  destination.pathname = "/stride/";
  destination.search = "";
  return Response.redirect(destination, 308);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname === "/health" || pathname === "/api/platform-health") {
      return secure(platformHealth(env));
    }

    if (pathname.startsWith("/api/newsletter/")) {
      try {
        return secure(await handleNewsletter(request, env, pathname));
      } catch (error) {
        console.error("newsletter_request_failed", error);
        return secure(Response.json({ error: "The newsletter service could not complete this request." }, { status: 502, headers: { "Cache-Control": "no-store" } }));
      }
    }

    if (pathname === "/intelligence" || pathname.startsWith("/intelligence/")) {
      return secure(legacyBhavCheckRedirect(request, pathname));
    }

    if (pathname === "/ecosystem" || pathname === "/ecosystem/") {
      const destination = new URL(request.url);
      destination.pathname = "/products/";
      return secure(Response.redirect(destination, 308));
    }

    if (pathname === "/paisaan/mutual-funds" || pathname.startsWith("/paisaan/mutual-funds/")) {
      return secure(movedMutualFundsRedirect(request));
    }

    for (const product of products) {
      if (pathname === product.path || pathname.startsWith(`${product.path}/`)) {
        const service = env[product.binding];
        if (!service) return secure(unavailable(product.binding.toLowerCase()));
        try {
          const response = secure(await service.fetch(requestForService(request)));
          if (product.binding === "PAISAAN") {
            response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
          }
          return response;
        } catch {
          return secure(unavailable(product.binding.toLowerCase()));
        }
      }
    }

    if (!env.LANDING) return secure(unavailable("landing"));
    try {
      return secure(await env.LANDING.fetch(requestForService(request)));
    } catch {
      return secure(unavailable("landing"));
    }
  },
};
