export default function AdminLoading() {
  return (
    <div className="space-y-6 animate-pulse" aria-busy="true" aria-label="Loading admin panel">
      <div className="h-36 rounded-2xl bg-pink-100/80" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl border border-stone-200 bg-white" />
        ))}
      </div>
      <div className="h-80 rounded-xl border border-stone-200 bg-white" />
    </div>
  );
}
