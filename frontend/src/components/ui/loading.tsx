export function LoadingState({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-10 text-slate-500 shadow-sm">
      <span className="animate-pulse">{label}</span>
    </div>
  );
}
