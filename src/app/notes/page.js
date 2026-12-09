"use client";

import {
  BookOpen,
  FileText,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import { getAllPublishedNotes } from "@/api/notes";
import { DisplayNoteCard } from "@/components/notes/DisplayNoteCard";
import { NoteSkeleton } from "@/components/notes/NoteCardSkeleton";
import Pagination from "@/components/Pagination";
import { getApiErrorMessage } from "@/helpers/getApiErrorMessage";
import { useInitialData } from "@/hooks/useInitialData";

const PAGE_SIZE = 10;
const SEARCH_DELAY = 400;

const DEFAULT_FILTERS = {
  subject: "",
  class_level: "",
  semester: "",
  ordering: "-published_at",
};

const SORT_OPTIONS = [
  { label: "Newest First", value: "-published_at" },
  { label: "Oldest First", value: "published_at" },
  { label: "Most Viewed", value: "-views" },
  { label: "Highest Rated", value: "-average_rating" },
];

const normalizeList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
};

const formatViews = (views = 0) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(views) || 0);

// Note Card
// function NoteCard({ note }) {
//   const rating = Number(note.average_rating);
//   const hasRating = Number.isFinite(rating) && rating > 0;

//   const [imageError, setImageError] = useState(false);

//   return (
//     <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl hover:shadow-slate-200/50">
//       {/* Image */}
//       <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
//         {note.featured_image_url && !imageError ? (
//           <Image
//             src={note.featured_image_url}
//             alt={note.title}
//             onError={() => setImageError(true)}
//             loading="lazy"
//             className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
//           />
//         ) : (
//           <div className="flex h-full items-center justify-center bg-linear-to-br from-primary/10 to-amber-100">
//             <BookOpen size={44} className="text-primary/40" />
//           </div>
//         )}

//         <span className="absolute left-3 top-3 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-primary shadow-sm">
//           Study Note
//         </span>
//       </div>

//       {/* Content */}
//       <div className="flex flex-1 flex-col p-5">
//         {/* Subject and class */}
//         <div className="mb-3 flex flex-wrap items-center gap-2">
//           {note.subject_name && (
//             <span className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
//               {note.subject_name}
//             </span>
//           )}

//           {note.class_level_name && (
//             <span className="text-xs font-medium text-muted">
//               {note.class_level_name}
//             </span>
//           )}
//         </div>

//         {/* Title */}
//         <h2 className="mb-2 line-clamp-2 text-lg font-bold leading-snug text-heading transition-colors group-hover:text-primary">
//           {note.title}
//         </h2>

//         {/* Description */}
//         <p className="mb-3 line-clamp-3 text-sm leading-relaxed text-body">
//           {note.description}
//         </p>

//         {/* Semester */}
//         {note.semester_name && (
//           <p className="mb-4 text-xs font-medium text-muted">
//             {note.semester_name}
//           </p>
//         )}

//         {/* Footer */}
//         <div className="mt-auto border-t border-slate-100 pt-4">
//           <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-muted">
//             <span className="flex items-center gap-1.5">
//               <Eye size={15} />
//               {formatViews(note.views)} views
//             </span>

//             <span className="flex items-center gap-1.5">
//               <Star
//                 size={15}
//                 className={hasRating ? "fill-amber-400 text-amber-400" : ""}
//               />

//               {hasRating ? rating.toFixed(1) : "Not rated"}

//               {Number(note.total_reviews) > 0 && ` (${note.total_reviews})`}
//             </span>
//           </div>

//           <div className="flex items-center justify-between gap-2">
//             <span className="flex items-center gap-1.5 text-xs text-muted">
//               <CalendarDays size={14} />
//               {getFormattedDateforDisplay(note.published_at) ||
//                 "Recently published"}
//             </span>

//             <Link
//               href={`/notes/${note.id}`}
//               className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary transition-all hover:gap-2.5"
//             >
//               Read More
//               <ArrowRight size={16} />
//             </Link>
//           </div>
//         </div>
//       </div>
//     </article>
//   );
// }

// Empty State
function EmptyState({ onReset, hasFilters }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-card px-6 py-16 text-center">
      <div className="mb-5 rounded-2xl bg-primary/10 p-5">
        <FileText size={34} className="text-primary" />
      </div>

      <h3 className="text-xl font-bold text-heading">No notes found</h3>

      <p className="mt-2 max-w-md text-sm leading-relaxed text-body">
        {hasFilters
          ? "We couldn't find any notes matching your filters. Try changing your search or resetting the filters."
          : "There are currently no published notes available. Please check back later."}
      </p>

      {hasFilters && (
        <button
          type="button"
          onClick={onReset}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
        >
          <RotateCcw size={16} />
          Reset Filters
        </button>
      )}
    </div>
  );
}

// Notes Page
const NotesPage = () => {
  const { subjects, classLevels, semesters } = useInitialData();

  // Filter data
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  // Notes and pagination
  const [notes, setNotes] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Request state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const subjectOptions = useMemo(() => normalizeList(subjects), [subjects]);

  const classLevelOptions = useMemo(
    () => normalizeList(classLevels),
    [classLevels],
  );

  const semesterOptions = useMemo(() => normalizeList(semesters), [semesters]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, SEARCH_DELAY);

    return () => clearTimeout(timer);
  }, [search]);

  // Filter handlers
  const updateFilter = (name, value) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));

    // Every filter change starts from page 1.
    setCurrentPage(1);
  };

  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  };

  const hasActiveFilters =
    Boolean(search.trim()) ||
    filters.subject !== "" ||
    filters.class_level !== "" ||
    filters.semester !== "" ||
    filters.ordering !== DEFAULT_FILTERS.ordering;

  // Fetch notes
  const fetchNotes = useCallback(
    async (isMounted) => {
      try {
        await Promise.resolve();
        if (!isMounted()) return;

        setLoading(true);
        setError(false);

        const response = await getAllPublishedNotes({
          page: currentPage,
          search: debouncedSearch,
          subject: filters.subject,
          semester: filters.semester,
          class_level: filters.class_level,
          ordering: filters.ordering,
        });

        if (!isMounted()) return;

        const data = response.data;

        setNotes(data.results || []);
        setTotalCount(data.count || 0);
      } catch (err) {
        if (!isMounted()) return;
        setNotes([]);
        setTotalCount(0);
        setError(true);

        toast.error(
          getApiErrorMessage(error) ||
            "Unable to load notes. Please try again.",
        );
      } finally {
        if (isMounted()) {
          setLoading(false);
        }
      }
    },
    [
      currentPage,
      debouncedSearch,
      filters.subject,
      filters.semester,
      filters.class_level,
      filters.ordering,
      error,
    ],
  );

  useEffect(() => {
    let active = true;

    const loadNotes = async () => {
      await fetchNotes(() => active);
    };

    loadNotes();
    return () => {
      active = false;
    };
  }, [fetchNotes]);

  // Retry
  const handleRetry = () => {
    setError(false);
    setCurrentPage((previous) => previous);
  };

  return (
    <main className="min-h-screen bg-background">
      {/* Page Header */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-primary">
            <BookOpen size={17} />
            Learning Resources
          </span>

          <h1 className="text-3xl font-bold tracking-tight text-heading sm:text-4xl">
            Explore Study Notes
          </h1>

          <p className="mt-4 text-base leading-relaxed text-body sm:text-sm">
            Discover quality study materials organized by subject, semester, and
            class level. Everything you need to make learning easier.
          </p>
        </div>
      </section>

      {/* Notes Content */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Filter Header */}
        <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal size={19} className="text-primary" />

            <h2 className="font-bold text-heading">Filter Study Notes</h2>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasActiveFilters}
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary transition hover:text-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw size={15} />
            Reset Filters
          </button>
        </div>

        {/* Filters */}
        <div className="mb-8 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-card p-4 sm:grid-cols-2 lg:grid-cols-6">
          {/* Search */}
          <div className="max-w-3xl lg:col-span-2">
            <div className="relative">
              <Search
                size={21}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search notes by title or keyword..."
                className="w-full rounded-xl border border-slate-200 bg-background py-2.5 pl-12 pr-12 text-sm text-heading outline-none transition placeholder:text-muted focus:border-primary focus:ring-4 focus:ring-primary/10 sm:text-base"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => handleSearch("")}
                  aria-label="Clear search"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-heading"
                >
                  <X size={19} />
                </button>
              )}
            </div>
          </div>

          {/* Class Level */}
          <div className="space-y-2">
            <select
              id="class_level"
              value={filters.class_level}
              onChange={(e) => updateFilter("class_level", e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-background px-3 py-3 text-sm text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
            >
              <option value="">All Class Levels</option>

              {classLevelOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          {/* Semester */}
          <div className="space-y-2">
            <select
              id="semester"
              value={filters.semester}
              onChange={(e) => updateFilter("semester", e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-background px-3 py-3 text-sm text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
            >
              <option value="">All Semesters</option>

              {semesterOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div className="space-y-2">
            <select
              id="subject"
              value={filters.subject}
              onChange={(e) => updateFilter("subject", e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-background px-3 py-3 text-sm text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
            >
              <option value="">All Subjects</option>

              {subjectOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          {/* Ordering */}
          <div className="space-y-2">
            <select
              id="ordering"
              value={filters.ordering}
              onChange={(e) => updateFilter("ordering", e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-background px-3 py-3 text-sm text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Results Header */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-heading">
              Available Study Notes
            </h2>

            {!loading && (
              <p className="mt-1 text-sm text-muted">
                {totalCount} {totalCount === 1 ? "note" : "notes"} found
              </p>
            )}
          </div>

          {!loading && notes.length > 0 && (
            <p className="text-sm text-muted">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}
              {" - "}
              {Math.min(currentPage * PAGE_SIZE, totalCount)}
              {" of "}
              {totalCount}
            </p>
          )}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <NoteSkeleton key={index} />
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-card px-6 py-16 text-center">
            <FileText size={38} className="text-muted" />

            <h3 className="mt-4 text-lg font-bold text-heading">
              Unable to load study notes
            </h3>

            <p className="mt-2 text-sm text-body">
              Something went wrong while fetching the notes.
            </p>

            <button
              type="button"
              onClick={() => {
                // Trigger a fresh request using a new page value.
                setCurrentPage((previous) => previous + 1);
                setCurrentPage((previous) => previous - 1);
              }}
              className="mt-5 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Notes Grid */}
        {!loading && !error && notes.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {notes.map((note) => (
                <DisplayNoteCard key={note.id} note={note} />
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        )}

        {/* Empty State */}
        {!loading && !error && notes.length === 0 && (
          <EmptyState onReset={resetFilters} hasFilters={hasActiveFilters} />
        )}
      </section>
    </main>
  );
};

export default NotesPage;
