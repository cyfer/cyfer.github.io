// Fixed labels only. No public reporting endpoint or per-visitor records.
const allowed = /^\/(artwork|learn_more|android|ios|instagram|tiktok|youtube|check)$/;

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    if (origin !== 'https://cyfertek.com') return new Response(null, {status: 403});
    const url = new URL(request.url);
    const match = allowed.exec(url.pathname);
    // Cloudflare may expose a stream even for an explicit zero-length POST.
    const empty = request.body === null || request.headers.get('Content-Length') === '0';
    if (!match || url.search || request.method !== 'POST' || !empty) {
      return new Response(null, {status: 400});
    }
    await env.DB.prepare(
      "INSERT INTO clicks(day, destination, total) VALUES(date('now'), ?, 1) " +
      "ON CONFLICT(day, destination) DO UPDATE SET total = total + 1"
    ).bind(match[1]).run();
    return new Response(null, {status: 204, headers: {'Access-Control-Allow-Origin': origin}});
  }
};
