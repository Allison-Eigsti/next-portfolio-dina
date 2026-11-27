// Neutral fallback for admin Suspense boundaries. It contains no admin data,
// so it is safe to include in a prerendered shell.
export default function AdminLoading() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <p className="text-sm text-gray-500">Loading…</p>
    </div>
  );
}
