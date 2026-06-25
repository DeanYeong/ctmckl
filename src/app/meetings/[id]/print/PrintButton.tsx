"use client";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="rounded-lg bg-slate-900 text-white text-sm px-4 py-2 hover:bg-slate-700"
    >
      Print / Save as PDF
    </button>
  );
}
