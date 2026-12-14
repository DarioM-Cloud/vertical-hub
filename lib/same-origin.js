// Cross-site request forgery check for route handlers (docs/design.md §5.1).
// Server actions get the same check from Next.js itself.
// Compares with `host` only: `x-forwarded-host` is a header any client can send, and the hosting
// platform sets `host` to the domain that was really requested.
export function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
