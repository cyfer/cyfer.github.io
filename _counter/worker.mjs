// No public reporting route. Read totals using authenticated D1 access.
const route = /^\/(instagram|facebook|youtube|tiktok|cyfertek|untagged)\/(visit|ios|android|home_ios|home_android)$/;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    if (origin !== 'https://cyfertek.com') return new Response(null, {status: 403});
    const url = new URL(request.url);
    const match = route.exec(url.pathname);
    if (!match || url.search || request.method !== 'POST' || Number(request.headers.get('Content-Length')) !== 0) {
      return new Response(null, {status: 400});
    }
    const [, source, event] = match;
    await env.DB.prepare(
      "INSERT INTO counts VALUES(date('now'), ?, ?, 1) " +
      "ON CONFLICT(day, source, event) DO UPDATE SET total = total + 1"
    ).bind(source, event).run();
    return new Response(null, {status: 204, headers: {'Access-Control-Allow-Origin': origin}});
  }
};
