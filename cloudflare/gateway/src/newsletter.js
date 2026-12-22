const JSON_HEADERS = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const CONSENT_VERSION = "2026-11-18";

function json(payload, status = 200, extra = {}) {
  return new Response(JSON.stringify(payload), { status, headers: { ...JSON_HEADERS, ...extra } });
}

function configured(env) {
  return Boolean(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY && env.SUPABASE_PUBLISHABLE_KEY);
}

async function authenticatedUser(request, env) {
  const authorization = request.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) return null;
  const response = await fetch(`${env.SUPABASE_URL}/auth/v1/user`, {
    headers: { Authorization: authorization, apikey: env.SUPABASE_PUBLISHABLE_KEY },
  });
  return response.ok ? response.json() : null;
}

async function supabase(env, path, options = {}) {
  return fetch(`${env.SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
}

async function resend(env, path, options = {}) {
  if (!env.RESEND_API_KEY) return null;
  return fetch(`https://api.resend.com${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
}

function splitName(user) {
  const name = String(user.user_metadata?.full_name || user.user_metadata?.name || "").trim();
  const parts = name.split(/\s+/).filter(Boolean);
  return { displayName: name || null, firstName: parts[0] || "", lastName: parts.slice(1).join(" ") };
}

async function syncResendContact(env, user, unsubscribed) {
  if (!env.RESEND_API_KEY || !env.RESEND_SEGMENT_ID) return { skipped: true };
  const { firstName, lastName } = splitName(user);
  const contactPath = `/contacts/${encodeURIComponent(user.email)}`;
  const response = await resend(env, "/contacts", {
    method: "POST",
    body: JSON.stringify({
      email: user.email,
      first_name: firstName,
      last_name: lastName,
      unsubscribed,
      segments: [{ id: env.RESEND_SEGMENT_ID }],
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok && response.status !== 409) throw new Error(payload.message || "Email provider rejected the contact update.");
  if (response.status === 409) {
    const update = await resend(env, contactPath, {
      method: "PATCH",
      body: JSON.stringify({ first_name: firstName, last_name: lastName, unsubscribed }),
    });
    const updated = await update.json().catch(() => ({}));
    if (!update.ok) throw new Error(updated.message || "Email provider rejected the contact update.");
    const segment = await resend(env, `${contactPath}/segments/${encodeURIComponent(env.RESEND_SEGMENT_ID)}`, { method: "POST" });
    if (!segment.ok && segment.status !== 409) {
      const segmentError = await segment.json().catch(() => ({}));
      throw new Error(segmentError.message || "Email provider rejected the newsletter segment update.");
    }
    return updated;
  }
  return payload;
}

async function recordPreference(env, user, action, source) {
  const subscribed = action === "subscribed";
  const now = new Date().toISOString();
  const { displayName } = splitName(user);
  const saved = await supabase(env, "rpc/record_newsletter_preference", {
    method: "POST",
    body: JSON.stringify({
      p_user_id: user.id,
      p_email: user.email,
      p_display_name: displayName,
      p_action: action,
      p_source: source,
      p_consent_version: CONSENT_VERSION,
      p_occurred_at: now,
    }),
  });
  if (!saved.ok) throw new Error("Could not save the newsletter preference.");
  const savedPayload = await saved.json();
  const preference = Array.isArray(savedPayload) ? savedPayload[0] : savedPayload;
  try {
    const contact = await syncResendContact(env, user, !subscribed);
    if (contact?.id) await supabase(env, `newsletter_subscriptions?user_id=eq.${encodeURIComponent(user.id)}`, { method: "PATCH", body: JSON.stringify({ provider_contact_id: contact.id }) });
    return { ...preference, provider_sync_pending: contact?.skipped === true };
  } catch (error) {
    console.error("newsletter_provider_sync_pending", error);
    return { ...preference, provider_sync_pending: true };
  }
}

function adminAllowed(request, env) {
  const supplied = request.headers.get("X-Newsletter-Admin") || "";
  if (!env.NEWSLETTER_ADMIN_TOKEN || !supplied) return false;
  return equalBytes(new TextEncoder().encode(supplied), new TextEncoder().encode(env.NEWSLETTER_ADMIN_TOKEN));
}

function decodeBase64(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function equalBytes(left, right) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) difference |= left[index] ^ right[index];
  return difference === 0;
}

async function verifyResendWebhook(request, rawBody, env) {
  if (!env.RESEND_WEBHOOK_SECRET?.startsWith("whsec_")) return false;
  const id = request.headers.get("svix-id");
  const timestamp = request.headers.get("svix-timestamp");
  const signatures = (request.headers.get("svix-signature") || "").split(" ").map((item) => item.split(",")).filter(([version]) => version === "v1");
  const unix = Number(timestamp);
  if (!id || !Number.isFinite(unix) || Math.abs(Date.now() / 1000 - unix) > 300) return false;
  const key = await crypto.subtle.importKey("raw", decodeBase64(env.RESEND_WEBHOOK_SECRET.slice(6)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expected = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${id}.${timestamp}.${rawBody}`)));
  return signatures.some(([, value]) => { try { return equalBytes(expected, decodeBase64(value)); } catch { return false; } });
}

async function handleResendWebhook(request, env) {
  const rawBody = await request.text();
  if (!(await verifyResendWebhook(request, rawBody, env))) return json({ error: "Invalid webhook signature." }, 400);
  const event = JSON.parse(rawBody);
  const email = event?.data?.email;
  if (event.type === "contact.updated" && email && event.data.unsubscribed === true) {
    const now = new Date().toISOString();
    const current = await supabase(env, `newsletter_subscriptions?email=eq.${encodeURIComponent(email)}&select=user_id,email&limit=1`, { headers: { Accept: "application/json" } });
    const row = current.ok ? (await current.json())[0] : null;
    await supabase(env, `newsletter_subscriptions?email=eq.${encodeURIComponent(email)}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ status: "unsubscribed", unsubscribed_at: now }) });
    if (row) await supabase(env, "newsletter_consent_events", { method: "POST", body: JSON.stringify({ user_id: row.user_id, email: row.email, action: "unsubscribed", source: "email_unsubscribe", consent_version: CONSENT_VERSION }) });
  }
  return json({ received: true });
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>\"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '\"': "&quot;", "'": "&#039;" })[character]);
}

function emailDocument({ title, preview, bodyHtml, canonicalUrl }) {
  const safeTitle = escapeHtml(title);
  const safePreview = escapeHtml(preview || "A clear, useful note from CapitalSense.");
  const source = canonicalUrl ? `<p style="margin:28px 0"><a href="${escapeHtml(canonicalUrl)}" style="color:#18392e;font-weight:700">Read the canonical article on CapitalSense</a></p>` : "";
  return `<!doctype html><html><body style="margin:0;background:#f3f4e8;color:#10271f;font-family:Arial,sans-serif"><div style="display:none;max-height:0;overflow:hidden">${safePreview}</div><main style="max-width:640px;margin:auto;padding:40px 24px"><p style="font-size:20px;font-weight:700">CapitalSense.</p><h1 style="font-size:34px;line-height:1.15">${safeTitle}</h1><div style="font-size:16px;line-height:1.7">${bodyHtml}</div>${source}<hr style="border:0;border-top:1px solid #cbd2c8;margin:36px 0"><p style="font-size:12px;line-height:1.6;color:#52645d">You received this because you explicitly joined the CapitalSense Brief. We send useful investor education, not daily noise. <a href="{{{RESEND_UNSUBSCRIBE_URL}}}" style="color:#18392e">Unsubscribe in one click</a>.</p></main></body></html>`;
}

function canonicalArticleUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.hostname !== "capitalsense.trade" || !url.pathname.startsWith("/insights/")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export async function handleNewsletter(request, env, pathname) {
  if (!configured(env)) return json({ error: "Newsletter storage is not configured yet." }, 503);

  if (pathname === "/api/newsletter/webhook" && request.method === "POST") return handleResendWebhook(request, env);

  if (pathname === "/api/newsletter/admin/subscribers" || pathname === "/api/newsletter/admin/export" || pathname === "/api/newsletter/admin/broadcast") {
    if (!adminAllowed(request, env)) return json({ error: "Admin access required." }, 401);
    if (pathname === "/api/newsletter/admin/broadcast") {
      if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
      if (!env.RESEND_API_KEY || !env.RESEND_SEGMENT_ID || !env.NEWSLETTER_FROM) return json({ error: "Email delivery is not configured." }, 503);
      const body = await request.json().catch(() => null);
      if (!body?.subject || !body?.bodyHtml) return json({ error: "Subject and email body are required." }, 400);
      if (String(body.subject).length > 150 || String(body.bodyHtml).length > 100000) return json({ error: "The broadcast content is too large." }, 400);
      const canonicalUrl = canonicalArticleUrl(body.canonicalUrl);
      if (body.canonicalUrl && !canonicalUrl) return json({ error: "Use a valid CapitalSense Insights URL." }, 400);
      const provider = await resend(env, "/broadcasts", {
        method: "POST",
        body: JSON.stringify({
          segment_id: env.RESEND_SEGMENT_ID,
          from: env.NEWSLETTER_FROM,
          subject: String(body.subject).slice(0, 150),
          html: emailDocument({ title: body.subject, preview: body.preview, bodyHtml: body.bodyHtml, canonicalUrl }),
          send: body.send === true,
          ...(body.scheduledAt ? { scheduled_at: body.scheduledAt } : {}),
        }),
      });
      const result = await provider.json().catch(() => ({}));
      if (!provider.ok) return json({ error: result.message || "Broadcast creation failed." }, 502);
      const campaign = await supabase(env, "newsletter_campaigns", { method: "POST", body: JSON.stringify({ subject: body.subject, preview_text: body.preview || null, canonical_url: canonicalUrl, provider_broadcast_id: result.id || null, status: body.send ? (body.scheduledAt ? "scheduled" : "sent") : "draft", scheduled_at: body.scheduledAt || null, sent_at: body.send && !body.scheduledAt ? new Date().toISOString() : null }) });
      if (!campaign.ok) return json({ error: "The broadcast was created, but its CapitalSense audit record could not be saved." }, 502);
      return json({ ok: true, broadcast: result, sent: body.send === true });
    }
    const list = await supabase(env, "newsletter_subscriptions?select=email,display_name,status,source,consented_at,unsubscribed_at&order=created_at.desc", { headers: { Accept: "application/json" } });
    if (!list.ok) return json({ error: "Could not read subscribers." }, 502);
    const rows = await list.json();
    if (pathname.endsWith("/export")) {
      const csv = ["email,first_name,last_name,subscribed_at,source", ...rows.filter((row) => row.status === "subscribed").map((row) => {
        const parts = String(row.display_name || "").split(/\s+/);
        return [row.email, parts.shift() || "", parts.join(" "), row.consented_at || "", row.source].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",");
      })].join("\n");
      return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=capitalsense-newsletter.csv", "Cache-Control": "no-store" } });
    }
    return json({ subscribers: rows, active: rows.filter((row) => row.status === "subscribed").length, unsubscribed: rows.filter((row) => row.status !== "subscribed").length });
  }

  const user = await authenticatedUser(request, env);
  if (!user?.id || !user.email) return json({ error: "Sign in is required." }, 401);
  if (pathname === "/api/newsletter/status" && request.method === "GET") {
    const response = await supabase(env, `newsletter_subscriptions?user_id=eq.${encodeURIComponent(user.id)}&select=status,consented_at,unsubscribed_at&limit=1`, { headers: { Accept: "application/json" } });
    const rows = response.ok ? await response.json() : [];
    return json({ status: rows[0]?.status || "not_subscribed", ...rows[0] });
  }
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
  if (pathname === "/api/newsletter/subscribe") {
    const body = await request.json().catch(() => ({}));
    const source = body?.source === "sign_in_checkbox" ? "sign_in_checkbox" : "account_preference";
    return json({ ok: true, preference: await recordPreference(env, user, "subscribed", source) });
  }
  if (pathname === "/api/newsletter/unsubscribe") return json({ ok: true, preference: await recordPreference(env, user, "unsubscribed", "account_preference") });
  return json({ error: "Newsletter endpoint not found." }, 404);
}
