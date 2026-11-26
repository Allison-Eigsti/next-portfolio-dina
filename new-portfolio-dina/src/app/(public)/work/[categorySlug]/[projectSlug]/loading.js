export default function Loading() {
  return (
    <div
      className="skeleton-enter mx-auto w-full max-w-6xl px-8 py-16"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Loading project…</span>

      <header className="mb-16" aria-hidden="true">
        <div className="h-12 w-4/5 rounded-sm bg-gray-100 motion-safe:animate-pulse sm:h-[4.5rem] sm:w-2/3" />

        <div className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-gray-200 pt-6 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              <div className="h-3 w-12 rounded-sm bg-gray-100 motion-safe:animate-pulse" />
              <div className="mt-2 h-4 w-24 rounded-sm bg-gray-100 motion-safe:animate-pulse" />
            </div>
          ))}
        </div>

        <div className="mt-12 space-y-3">
          <div className="h-5 w-full rounded-sm bg-gray-100 motion-safe:animate-pulse" />
          <div className="h-5 w-11/12 rounded-sm bg-gray-100 motion-safe:animate-pulse" />
          <div className="h-5 w-2/3 rounded-sm bg-gray-100 motion-safe:animate-pulse" />
        </div>
      </header>

      <div className="space-y-8" aria-hidden="true">
        <div className="aspect-[3/2] w-full bg-gray-100 motion-safe:animate-pulse" />
        <div className="aspect-[3/2] w-full bg-gray-100 motion-safe:animate-pulse" />
      </div>
    </div>
  );
}