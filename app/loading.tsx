export default function Loading() {
  return (
    <div className="min-h-[60vh] bg-[#fcf9f8] flex flex-col items-center justify-center gap-4 px-6">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <div className="absolute inset-0 rounded-full border-4 border-pink-100 border-t-[#b90064] animate-spin" />
        <span className="text-xl" aria-hidden>
          🌸
        </span>
      </div>
      <p className="font-['DM_Sans'] text-sm font-medium text-[#8e6f77]">
        Loading Florenza…
      </p>
    </div>
  );
}
