"use client";

import { MdChecklist } from "react-icons/md";

export function SelectButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-4 right-4 z-40 flex min-h-11 items-center gap-2 rounded-control border border-ink/10 bg-blush px-4 py-2.5 text-label font-semibold text-ink shadow-lg sm:bottom-5 sm:right-5 sm:px-5 sm:py-3.5 sm:text-small transition-transform hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 active:shadow-md"
      aria-label="Select photos to download"
    >
      <MdChecklist aria-hidden className="shrink-0 text-[1.25em]" />
      Select
    </button>
  );
}
