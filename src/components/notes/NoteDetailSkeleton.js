const NoteDetailSkeleton = () => {
  return (
    <div className="min-h-screen bg-background">
      <div className="h-16 bg-white border-b border-slate-200" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
        <div className="flex gap-3 mb-5">
          <div className="h-7 w-24 bg-slate-200 rounded-full" />
          <div className="h-7 w-28 bg-slate-200 rounded-full" />
        </div>

        <div className="h-10 bg-slate-200 rounded-lg max-w-2xl" />
        <div className="h-5 bg-slate-200 rounded-lg max-w-xl mt-4" />

        <div className="flex gap-5 mt-7 mb-8">
          <div className="h-4 w-20 bg-slate-200 rounded" />
          <div className="h-4 w-24 bg-slate-200 rounded" />
          <div className="h-4 w-32 bg-slate-200 rounded" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 space-y-6">
            <div className="h-7 w-40 bg-slate-200 rounded" />
            <div className="h-4 w-full bg-slate-200 rounded" />
            <div className="h-4 w-5/6 bg-slate-200 rounded" />
            <div className="h-4 w-full bg-slate-200 rounded" />
            <div className="h-32 w-full bg-slate-100 rounded-xl" />
            <div className="h-4 w-4/5 bg-slate-200 rounded" />
          </div>

          <div className="h-80 bg-white border border-slate-200 rounded-2xl" />
        </div>
      </div>
    </div>
  );
};

export default NoteDetailSkeleton;
