import { requireAdminApi } from "@/lib/auth/dal";

// Minimal protected endpoint: useful for verifying that admin Route Handlers
// reject requests without a valid session. No CRUD lives here.
export async function GET(request) {
  const auth = await requireAdminApi(request);

  if (auth instanceof Response) return auth;

  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
