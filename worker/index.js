import { analyticsRoute } from '../src/new-ui/analytics-route.js';

function country(request) {
  const value = request.cf?.country;
  return typeof value === 'string' && /^[A-Z]{2}$/.test(value) ? value : 'unknown';
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/__nebula-analytics' && request.method === 'POST') {
      let payload;
      try {
        payload = await request.json();
      } catch {
        return new Response(null, { status: 400 });
      }
      if (payload?.event !== 'page_view' || typeof payload.route !== 'string') {
        return new Response(null, { status: 400 });
      }
      // Re-sanitize at the storage boundary, including requests from older clients.
      env.NEBULA_ANALYTICS.writeDataPoint({
        blobs: ['page_view', analyticsRoute(payload.route), country(request), url.hostname],
        doubles: [1],
        indexes: [url.hostname],
      });
      return new Response(null, { status: 204 });
    }

    const response = await env.ASSETS.fetch(request);
    // Only broad traffic information; never log the request or its headers/URL.
    if (request.headers.get('accept')?.includes('text/html')) {
      console.log(JSON.stringify({
        event: 'page_visit',
        country: country(request),
        status: response.status,
      }));
    }
    return response;
  },
};
