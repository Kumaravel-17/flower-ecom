export default function ShopLoading() {
  return (
    <div className="min-h-screen bg-[#fcf9f8] animate-pulse" aria-busy="true" aria-label="Loading shop">
      {/* Hero skeleton */}
      <div className="h-[500px] sm:h-[614px] w-full bg-gradient-to-r from-pink-100/70 via-rose-50 to-pink-50/40 mb-[120px] flex items-center">
        <div className="w-full max-w-[1280px] mx-auto px-6 space-y-5">
          <div className="h-7 w-40 rounded-full bg-pink-200/60" />
          <div className="h-14 w-full max-w-md rounded-xl bg-stone-200/80" />
          <div className="h-5 w-full max-w-lg rounded bg-stone-200/60" />
          <div className="h-5 w-full max-w-sm rounded bg-stone-200/60" />
          <div className="flex gap-4 pt-4">
            <div className="h-12 w-40 rounded-full bg-pink-200/80" />
            <div className="h-12 w-32 rounded-full bg-white/80 border border-pink-200" />
          </div>
        </div>
      </div>

      {/* Quick strip skeleton */}
      <div className="max-w-[1280px] mx-auto px-6 mb-12 flex gap-4 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex-shrink-0 w-48 bg-white rounded-2xl p-4 border border-pink-100 space-y-3">
            <div className="h-32 rounded-xl bg-pink-100/60" />
            <div className="h-4 w-3/4 rounded bg-stone-200" />
          </div>
        ))}
      </div>

      {/* Sidebar + products grid skeleton */}
      <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-10 pb-[120px]">
        <aside className="md:col-span-3 space-y-8">
          <div className="h-7 w-28 rounded bg-stone-200" />
          <div className="h-10 w-full rounded-xl bg-white border border-pink-100" />
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-5 w-32 rounded bg-stone-200/70" />
            ))}
          </div>
        </aside>
        <div className="md:col-span-9 space-y-8">
          <div className="flex justify-between items-center border-b border-[#e5e2e1] pb-8">
            <div className="space-y-2">
              <div className="h-3 w-20 rounded bg-pink-200/70" />
              <div className="h-8 w-64 rounded bg-stone-200" />
            </div>
            <div className="h-6 w-32 rounded bg-stone-200/70" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-3xl overflow-hidden border border-pink-100 shadow-sm">
                <div className="h-52 bg-pink-100/60" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-16 rounded bg-pink-100" />
                  <div className="h-5 w-3/4 rounded bg-stone-200" />
                  <div className="h-5 w-20 rounded bg-stone-100" />
                  <div className="h-10 w-full rounded-2xl bg-pink-100/80" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
