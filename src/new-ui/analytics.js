const endpoint = '/__nebula-analytics';

function route() {
  const value = location.hash || '#/home';
  return value.slice(0, 200);
}

function trackPageView() {
  fetch(endpoint, {
    method: 'POST',
    keepalive: true,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ event: 'page_view', route: route() }),
  }).catch(() => {
    // Analytics must never affect browsing.
  });
}

export function startAnalytics() {
  trackPageView();
  window.addEventListener('hashchange', trackPageView);
}
