'use client';

import { useState } from 'react';

type Subscriber = { email: string; display_name: string | null; status: string; source: string; consented_at: string | null };

export function NewsletterAdmin() {
  const [token, setToken] = useState('');
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [counts, setCounts] = useState({ active: 0, unsubscribed: 0 });
  const [subject, setSubject] = useState('');
  const [preview, setPreview] = useState('');
  const [canonicalUrl, setCanonicalUrl] = useState('');
  const [bodyHtml, setBodyHtml] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function api(path: string, init: RequestInit = {}) {
    const response = await fetch(path, { ...init, headers: { 'Content-Type': 'application/json', 'X-Newsletter-Admin': token, ...(init.headers || {}) } });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || 'Admin request failed.');
    return payload;
  }

  async function load() {
    setBusy(true); setMessage('');
    try {
      const data = await api('/api/newsletter/admin/subscribers');
      setSubscribers(data.subscribers); setCounts({ active: data.active, unsubscribed: data.unsubscribed });
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not load subscribers.'); }
    finally { setBusy(false); }
  }

  async function broadcast(send: boolean) {
    if (send && !window.confirm(`Send this email to ${counts.active} active subscribers?`)) return;
    setBusy(true); setMessage('');
    try {
      const data = await api('/api/newsletter/admin/broadcast', { method: 'POST', body: JSON.stringify({ subject, preview, canonicalUrl, bodyHtml, send }) });
      setMessage(data.sent ? 'The broadcast has been queued for delivery.' : 'Draft created in Resend. Review it there before sending.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not create the broadcast.'); }
    finally { setBusy(false); }
  }

  async function exportCsv() {
    setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/newsletter/admin/export', { headers: { 'X-Newsletter-Admin': token } });
      if (!response.ok) throw new Error('The export could not be created.');
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a'); link.href = url; link.download = 'capitalsense-newsletter.csv'; link.click();
      URL.revokeObjectURL(url);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'The export could not be created.'); }
    finally { setBusy(false); }
  }

  return <div className="newsletter-admin-shell">
    <section className="newsletter-admin-auth"><label>Admin token<input type="password" value={token} autoComplete="off" onChange={(event) => setToken(event.target.value)} /></label><button type="button" disabled={!token || busy} onClick={() => void load()}>Load mailing list</button></section>
    <section className="newsletter-admin-stats"><div><span>Active</span><strong>{counts.active}</strong></div><div><span>Unsubscribed</span><strong>{counts.unsubscribed}</strong></div><button type="button" disabled={!token || busy} onClick={() => void exportCsv()}>Export opt-in CSV</button></section>
    <section className="newsletter-composer">
      <h2>Compose a broadcast</h2>
      <label>Subject<input value={subject} maxLength={150} onChange={(event) => setSubject(event.target.value)} /></label>
      <label>Inbox preview<input value={preview} onChange={(event) => setPreview(event.target.value)} /></label>
      <label>Canonical CapitalSense article URL<input type="url" value={canonicalUrl} placeholder="https://capitalsense.trade/insights/..." onChange={(event) => setCanonicalUrl(event.target.value)} /></label>
      <label>Email body HTML<textarea rows={12} value={bodyHtml} placeholder="Use simple paragraphs, headings and links." onChange={(event) => setBodyHtml(event.target.value)} /></label>
      <div><button type="button" disabled={busy || !subject || !bodyHtml || !token} onClick={() => void broadcast(false)}>Create draft</button><button className="admin-send" type="button" disabled={busy || !subject || !bodyHtml || !token} onClick={() => void broadcast(true)}>Send now</button></div>
    </section>
    {message && <p className="newsletter-message" role="status">{message}</p>}
    <section className="newsletter-admin-list"><h2>Recent contacts</h2>{subscribers.slice(0, 50).map((subscriber) => <div key={subscriber.email}><span><strong>{subscriber.display_name || 'CapitalSense reader'}</strong><small>{subscriber.email}</small></span><b data-status={subscriber.status}>{subscriber.status}</b></div>)}</section>
  </div>;
}
