"use client";

export default function ApiErrorFallback({
  message,
  onRetry,
  fullScreen = true,
}: {
  message?: string | null;
  onRetry: () => void;
  fullScreen?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center bg-[#fcf9f8] px-6 text-center ${
        fullScreen ? "min-h-screen" : "min-h-[420px] rounded-2xl border border-[#f0e2e8] bg-white py-16"
      }`}
      role="alert"
    >
      <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600 border border-rose-100">
        <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24" aria-hidden>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 9v3.75m0 3.75h.008v.008H12v-.008zM10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
          />
        </svg>
      </div>
      <h1 className="font-eb-garamond text-3xl text-[#1c1b1b] mb-2">
        Unable to load page
      </h1>
      <p className="font-dm-sans text-sm text-[#8e6f77] max-w-md mb-6">
        {message || "We could not connect to the server. Please check your connection and try again."}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center justify-center rounded-full bg-[#b90064] px-7 py-3 font-dm-sans text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-[0.98]"
      >
        Try again
      </button>
    </div>
  );
}
