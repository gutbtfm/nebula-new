export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/__nebula-analytics' && request.method === 'POST') {
      let event = 'page_view';
      let route = '#/home';
      try {
        const payload = await request.json();
        if (payload?.event === 'page_view') event = payload.event;
        if (typeof payload?.route === 'string' && payload.route.startsWith('#/')) {
          route = payload.route.slice(0, 200);
        }
      } catch {
        // Keep a minimal, valid event if a browser closes during the request.
      }
      env.NEBULA_ANALYTICS.writeDataPoint({
        blobs: [event, route, request.cf?.country || 'unknown', url.hostname],
        doubles: [1],
        indexes: [url.hostname],
      });
      return new Response(null, { status: 204 });
    }

    const response = await env.ASSETS.fetch(request);
    // Record only broad traffic information for page visits. No IP addresses,
    // query strings, profile names, cookies, or browsing history are logged.
    if (request.headers.get('accept')?.includes('text/html')) {
      console.log(JSON.stringify({
        event: 'page_visit',
        country: request.cf?.country || 'unknown',
        status: response.status,
      }));
    }
    return response;
  },
};
