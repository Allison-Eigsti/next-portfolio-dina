export default function Loading() {
  return (
    <div
      className="skeleton-enter mx-auto w-full max-w-4xl px-6 py-16"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">Loading projects…</span>

      <header className="mb-16" aria-hidden="true">
        <div className="mb-4 h-12 w-3/4 rounded-sm bg-gray-100 motion-safe:animate-pulse sm:h-[4.5rem] sm:w-2/3" />
        <div className="h-5 w-1/2 rounded-sm bg-gray-100 motion-safe:animate-pulse" />
      </header>

      <div className="flex flex-col gap-20" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i}>
            <div className="aspect-[4/3] w-full bg-gray-100 motion-safe:animate-pulse" />
            <div className="mt-5 h-6 w-1/3 rounded-sm bg-gray-100 motion-safe:animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}