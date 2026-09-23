export default {
  async fetch(request, env) {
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
