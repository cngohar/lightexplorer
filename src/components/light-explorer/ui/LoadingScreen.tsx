'use client'

export default function LoadingScreen({ onReadHistory }: { onReadHistory: () => void }) {
  return (
    <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#f6efe0]">
      <div className="relative mb-6 h-16 w-16 animate-pulse">
        <svg viewBox="0 0 64 64" className="h-full w-full">
          <path
            d="M32 6 C44 6 52 15 52 26 C52 34 47 39 43 44 C41 46 40 49 40 52 L24 52 C24 49 23 46 21 44 C17 39 12 34 12 26 C12 15 20 6 32 6 Z"
            fill="none"
            stroke="#b08d57"
            strokeWidth="2.5"
          />
          <path d="M26 26 C29 20 35 20 38 26 C35 32 29 32 26 26 Z" fill="#e8a94a" opacity="0.85" />
          <rect x="26" y="52" width="12" height="4" rx="1.5" fill="#8a6a44" />
        </svg>
      </div>
      <h2 className="text-sm font-semibold uppercase tracking-[0.3em] text-[#5a4a35]">
        Light Explorer
      </h2>
      <p role="status" className="mt-2 animate-pulse text-xs tracking-wide text-[#8a7a62]">
        Reconstructing laboratory...
      </p>
      <button type="button" onClick={onReadHistory} className="mt-5 px-3 py-2 text-sm font-medium text-[#5a4a35] underline underline-offset-4">
        Read the history
      </button>
    </div>
  )
}
