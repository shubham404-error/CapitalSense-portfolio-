// Only the public shortlist can be requested. No client query, headers or cookies
// are ever sent to the provider.
export async function navHistory(request, code, funds, load = fetch) {
  const fail = (status, error) => Response.json({ error }, {status,headers:{'Cache-Control':'no-store'}});
  if (request.method !== 'GET') return fail(405, 'Read-only endpoint');
  if (!/^\d{4,9}$/.test(code) || !funds.some(f => f.schemeCode === code)) return fail(404, 'Unknown scheme');
  try {
    const response = await load('https://api.mfapi.in/mf/' + code, {
      redirect:'error', signal:AbortSignal.timeout(10000), headers:{Accept:'application/json'},
      cf:{cacheEverything:true,cacheTtlByStatus:{'200-299':900,'400-599':0}},
    });
    if (!response.ok) return fail(response.status === 429 ? 429 : 502,'NAV provider unavailable');
    const body = await response.json();
    if (String(body?.meta?.scheme_code) !== code || !Array.isArray(body.data) || !body.data.length)
      return fail(502,'Unverified NAV response');
    return Response.json({meta:body.meta,data:body.data},{headers:{
      'Cache-Control':'public, max-age=300, s-maxage=900, stale-if-error=3600',
      'X-Content-Type-Options':'nosniff',
    }});
  } catch {
    return fail(503, 'Fund history is temporarily unavailable');
  }
}
