import "server-only";

// Server Actions get an Origin/Host check from Next.js. Route Handlers that
// mutate state need to do the equivalent check themselves.
export function isSameOrigin(request) {
  const origin = request.headers.get("origin");

  if (!origin) return false;

  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}
