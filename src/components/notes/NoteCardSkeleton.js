export const NoteSkeleton = () => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-card">
      <div className="aspect-16/10 animate-pulse bg-slate-200" />

      <div className="space-y-4 p-5">
        <div className="h-5 w-1/3 animate-pulse rounded bg-slate-200" />
        <div className="h-6 w-4/5 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
        <div className="h-10 animate-pulse rounded bg-slate-100" />
      </div>
    </div>
  );
};
