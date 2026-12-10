"use client";

import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ChevronRight,
  FileText,
  GraduationCap,
  Landmark,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

import { getAllPublishedNotes } from "@/api/notes";
import { DisplayNoteCard } from "@/components/notes/DisplayNoteCard";
import { NoteSkeleton } from "@/components/notes/NoteCardSkeleton";
import Pagination from "@/components/Pagination";
import { getApiErrorMessage } from "@/helpers/getApiErrorMessage";
import { useInitialData } from "@/hooks/useInitialData";

const PAGE_SIZE = 10;
const SEARCH_DELAY = 400;

const SORT_OPTIONS = [
  { label: "Newest First", value: "-published_at" },
  { label: "Oldest First", value: "published_at" },
  { label: "A - Z", value: "title" },
];

const normalizeList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
};

// Academic selection card
function ExplorerCard({ item, icon: Icon, description, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-4 rounded-2xl border border-slate-200 bg-card p-5 text-left transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
        <Icon size={23} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate font-bold text-heading transition-colors group-hover:text-primary">
          {item.name}
        </h3>

        {description && (
          <p className="mt-1 line-clamp-1 text-xs text-muted">{description}</p>
        )}
      </div>

      <ChevronRight
        size={19}
        className="shrink-0 text-muted transition-transform group-hover:translate-x-1 group-hover:text-primary"
      />
    </button>
  );
}

// Empty state
function EmptyState({ onReset }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-card px-6 py-16 text-center">
      <div className="mb-5 rounded-2xl bg-primary/10 p-5">
        <FileText size={34} className="text-primary" />
      </div>

      <h3 className="text-xl font-bold text-heading">No notes found</h3>

      <p className="mt-2 max-w-md text-sm text-body">
        No published notes are currently available for this subject. Please
        explore another subject.
      </p>

      <button
        type="button"
        onClick={onReset}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover"
      >
        <ArrowLeft size={16} />
        Explore Other Subjects
      </button>
    </div>
  );
}

const NotesPage = () => {
  const { faculties, classLevels, semesters, subjects } = useInitialData();

  const boardOptions = useMemo(() => normalizeList(faculties), [faculties]);

  const classLevelOptions = useMemo(
    () => normalizeList(classLevels),
    [classLevels],
  );

  const semesterOptions = useMemo(() => normalizeList(semesters), [semesters]);

  const subjectOptions = useMemo(() => normalizeList(subjects), [subjects]);

  // Hierarchical selection
  const [selection, setSelection] = useState({
    faculty: null,
    class_level: null,
    semester: null,
    subject: null,
  });

  const hasSelectedSubject = Boolean(selection.subject);

  // Notes filters
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [ordering, setOrdering] = useState("-published_at");

  // Notes and pagination
  const [notes, setNotes] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Request state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  // Resolve selected academic objects
  const selectedBoard = boardOptions.find(
    (item) => Number(item.id) === Number(selection.faculty),
  );

  const selectedClassLevel = classLevelOptions.find(
    (item) => Number(item.id) === Number(selection.class_level),
  );

  const selectedSemester = semesterOptions.find(
    (item) => Number(item.id) === Number(selection.semester),
  );

  const selectedSubject = subjectOptions.find(
    (item) => Number(item.id) === Number(selection.subject),
  );

  // Filter class levels according to selected board
  const filteredClassLevels = useMemo(() => {
    if (!selection.faculty) return [];

    return classLevelOptions.filter(
      (item) => Number(item.faculty) === Number(selection.faculty),
    );
  }, [classLevelOptions, selection.faculty]);

  // Filter semesters according to selected class level
  const filteredSemesters = useMemo(() => {
    if (!selection.class_level) return [];

    return semesterOptions.filter(
      (item) => Number(item.class_level) === Number(selection.class_level),
    );
  }, [semesterOptions, selection.class_level]);

  /*
   * If the selected class has semester records, the user must
   * select a semester before choosing a subject.
   *
   * If it has no semester records (e.g. Grade 10), skip that step.
   */
  const hasSemestersForSelectedClass =
    Boolean(selection.class_level) && filteredSemesters.length > 0;

  // Filter subjects according to the selected academic path
  const filteredSubjects = useMemo(() => {
    if (!selection.faculty || !selection.class_level) {
      return [];
    }

    return subjectOptions.filter((item) => {
      const matchesFaculty = Number(item.faculty) === Number(selection.faculty);

      const matchesClassLevel =
        Number(item.class_level) === Number(selection.class_level);

      /*
       * Semester-based class:
       *   Only show subjects belonging to the selected semester.
       *
       * Non-semester class:
       *   Only show subjects whose semester is null.
       */
      const matchesSemester = selection.semester
        ? Number(item.semester) === Number(selection.semester)
        : item.semester == null;

      return (
        matchesFaculty &&
        matchesClassLevel &&
        matchesSemester &&
        item.is_active !== false
      );
    });
  }, [
    subjectOptions,
    selection.faculty,
    selection.class_level,
    selection.semester,
  ]);

  // Determine current explorer step
  const currentStep = !selection.faculty
    ? "board"
    : !selection.class_level
      ? "class"
      : hasSemestersForSelectedClass && !selection.semester
        ? "semester"
        : !selection.subject
          ? "subject"
          : "notes";

  const STEP_CONFIG = {
    board: {
      title: "Select Your Board",
      description:
        "Choose your educational board or university to explore available study materials.",
      icon: Landmark,
    },
    class: {
      title: "Select Your Class Level",
      description:
        "Choose the class or academic program you are currently studying.",
      icon: GraduationCap,
    },
    semester: {
      title: "Select Your Semester",
      description:
        "Select the semester for which you want to explore study notes.",
      icon: CalendarDays,
    },
    subject: {
      title: "Select Your Subject",
      description:
        "Choose a subject to discover its available study materials.",
      icon: BookOpen,
    },
    notes: {
      title: "Study Notes",
      description:
        "Explore published notes, search by title, and sort your learning resources.",
      icon: FileText,
    },
  };

  const stepConfig = STEP_CONFIG[currentStep];

  // Selection handlers
  const selectBoard = (id) => {
    setSelection({
      faculty: id,
      class_level: null,
      semester: null,
      subject: null,
    });

    setCurrentPage(1);
    setNotes([]);
    setTotalCount(0);
    setError(false);
  };

  const selectClassLevel = (id) => {
    setSelection((previous) => ({
      ...previous,
      class_level: id,
      semester: null,
      subject: null,
    }));

    setCurrentPage(1);
    setNotes([]);
    setTotalCount(0);
    setError(false);
  };

  const selectSemester = (id) => {
    setSelection((previous) => ({
      ...previous,
      semester: id,
      subject: null,
    }));

    setCurrentPage(1);
    setNotes([]);
    setTotalCount(0);
    setError(false);
  };

  const selectSubject = (id) => {
    setSelection((previous) => ({
      ...previous,
      subject: id,
    }));

    setCurrentPage(1);
    setSearch("");
    setDebouncedSearch("");
    setNotes([]);
    setTotalCount(0);
    setError(false);
  };

  // Breadcrumb navigation
  const navigateToStep = (step) => {
    setSelection((previous) => {
      switch (step) {
        case "board":
          return {
            faculty: null,
            class_level: null,
            semester: null,
            subject: null,
          };

        case "class":
          return {
            ...previous,
            class_level: null,
            semester: null,
            subject: null,
          };

        case "semester":
          return {
            ...previous,
            semester: null,
            subject: null,
          };

        case "subject":
          return {
            ...previous,
            subject: null,
          };

        default:
          return previous;
      }
    });

    setCurrentPage(1);
    setNotes([]);
    setTotalCount(0);
    setError(false);
  };

  const resetExplorer = () => {
    setSelection({
      faculty: null,
      class_level: null,
      semester: null,
      subject: null,
    });

    setSearch("");
    setDebouncedSearch("");
    setOrdering("-published_at");
    setCurrentPage(1);
    setNotes([]);
    setTotalCount(0);
    setError(false);
    setLoading(false);
  };

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setCurrentPage(1);
    }, SEARCH_DELAY);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch notes only after subject selection
  useEffect(() => {
    if (!selection.subject) return;

    let active = true;

    const fetchNotes = async () => {
      try {
        setLoading(true);
        setError(false);

        const response = await getAllPublishedNotes({
          faculty: selection.faculty,
          class_level: selection.class_level,
          semester: selection.semester || undefined,
          subject: selection.subject,
          search: debouncedSearch,
          ordering,
          page: currentPage,
        });

        if (!active) return;

        const data = response.data;
        const results = normalizeList(data);

        setNotes(results);

        setTotalCount(
          Array.isArray(data) ? data.length : (data?.count ?? results.length),
        );
      } catch (err) {
        if (!active) return;

        setNotes([]);
        setTotalCount(0);
        setError(true);

        toast.error(
          getApiErrorMessage(err) ||
            "Unable to load study notes. Please try again.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchNotes();

    return () => {
      active = false;
    };
  }, [
    selection.faculty,
    selection.class_level,
    selection.semester,
    selection.subject,
    debouncedSearch,
    ordering,
    currentPage,
    retryKey,
  ]);

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const hasActiveFilters = Boolean(search) || ordering !== "-published_at";

  // Current selection cards
  const renderExplorerCards = () => {
    switch (currentStep) {
      case "board":
        return boardOptions.map((item) => (
          <ExplorerCard
            key={item.id}
            item={item}
            icon={Landmark}
            description="Board / University"
            onClick={() => selectBoard(item.id)}
          />
        ));

      case "class":
        return filteredClassLevels.map((item) => (
          <ExplorerCard
            key={item.id}
            item={item}
            icon={GraduationCap}
            description={item.level_type_display || "Class Level"}
            onClick={() => selectClassLevel(item.id)}
          />
        ));

      case "semester":
        return filteredSemesters.map((item) => (
          <ExplorerCard
            key={item.id}
            item={item}
            icon={CalendarDays}
            description={item.class_level_name}
            onClick={() => selectSemester(item.id)}
          />
        ));

      case "subject":
        return filteredSubjects.map((item) => (
          <ExplorerCard
            key={item.id}
            item={item}
            icon={BookOpen}
            description={item.semester_name || "Subject"}
            onClick={() => selectSubject(item.id)}
          />
        ));

      default:
        return null;
    }
  };

  const hasExplorerOptions = {
    board: boardOptions.length > 0,
    class: filteredClassLevels.length > 0,
    semester: filteredSemesters.length > 0,
    subject: filteredSubjects.length > 0,
  };

  // Determine where the user should go back from the subject step
  const goBackFromSubject = () => {
    if (hasSemestersForSelectedClass) {
      navigateToStep("semester");
    } else {
      navigateToStep("class");
    }
  };

  return (
    <main className="min-h-screen bg-background">
      s
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        {/* Breadcrumb navigation */}
        {selection.faculty && (
          <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
            <button
              type="button"
              onClick={() => navigateToStep("board")}
              className="font-medium text-muted transition hover:text-primary"
            >
              {selectedBoard?.name || "Board"}
            </button>

            {selection.class_level && (
              <>
                <ChevronRight size={15} className="text-muted" />

                <button
                  type="button"
                  onClick={() => navigateToStep("class")}
                  className="font-medium text-muted transition hover:text-primary"
                >
                  {selectedClassLevel?.name}
                </button>
              </>
            )}

            {/* Only show semester breadcrumb when a semester is selected */}
            {selection.semester && (
              <>
                <ChevronRight size={15} className="text-muted" />

                <button
                  type="button"
                  onClick={() => navigateToStep("semester")}
                  className="font-medium text-muted transition hover:text-primary"
                >
                  {selectedSemester?.name}
                </button>
              </>
            )}

            {selection.subject && (
              <>
                <ChevronRight size={15} className="text-muted" />

                <button
                  type="button"
                  onClick={() => navigateToStep("subject")}
                  className="font-semibold text-primary"
                >
                  {selectedSubject?.name}
                </button>
              </>
            )}
          </div>
        )}

        {/* Explorer header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <stepConfig.icon size={19} className="text-primary" />

              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                {currentStep === "notes"
                  ? "Learning Materials"
                  : "Academic Explorer"}
              </span>
            </div>

            <h2 className="text-2xl font-bold text-heading">
              {stepConfig.title}
            </h2>

            <p className="mt-2 text-sm text-body">{stepConfig.description}</p>
          </div>

          <button
            type="button"
            onClick={resetExplorer}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-card px-4 py-2.5 text-sm font-semibold text-body transition hover:border-primary hover:text-primary"
          >
            <RotateCcw size={15} />
            Start Over
          </button>
        </div>

        {/* Academic explorer */}
        {currentStep !== "notes" && (
          <>
            {hasExplorerOptions[currentStep] ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {renderExplorerCards()}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-card px-6 py-14 text-center">
                <FileText size={36} className="mx-auto text-muted" />

                <h3 className="mt-4 font-bold text-heading">
                  No options available
                </h3>

                <p className="mt-2 text-sm text-body">
                  There are no available options for this selection.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    if (currentStep === "class") {
                      navigateToStep("board");
                    } else if (currentStep === "semester") {
                      navigateToStep("class");
                    } else if (currentStep === "subject") {
                      goBackFromSubject();
                    }
                  }}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover"
                >
                  <ArrowLeft size={16} />
                  Go Back
                </button>
              </div>
            )}
          </>
        )}

        {/* Notes section */}
        {hasSelectedSubject && currentStep === "notes" && (
          <>
            {/* Selected subject information */}
            <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-primary/15 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-card p-3 text-primary shadow-sm">
                  <BookOpen size={25} />
                </div>

                <div>
                  <h3 className="font-bold text-heading">
                    {selectedSubject?.name}
                  </h3>

                  <p className="mt-1 text-xs text-body">
                    {selectedBoard?.name} / {selectedClassLevel?.name}
                    {selectedSemester && ` / ${selectedSemester.name}`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigateToStep("subject")}
                className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary-hover"
              >
                <ArrowLeft size={16} />
                Change Subject
              </button>
            </div>

            {/* Search and sorting */}
            <div className="mb-8 rounded-2xl border border-slate-200 bg-card p-4">
              <div className="mb-4 flex items-center gap-2">
                <SlidersHorizontal size={18} className="text-primary" />
                <h3 className="font-bold text-heading">Find Study Notes</h3>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_220px]">
                <div className="relative">
                  <Search
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search notes by title..."
                    className="w-full rounded-xl border border-slate-200 bg-background py-3 pl-11 pr-11 text-sm text-heading outline-none transition placeholder:text-muted focus:border-primary focus:ring-4 focus:ring-primary/10"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear search"
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-heading"
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>

                <select
                  value={ordering}
                  onChange={(e) => {
                    setOrdering(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-background px-4 py-3 text-sm text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setOrdering("-published_at");
                    setCurrentPage(1);
                  }}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-hover"
                >
                  <RotateCcw size={13} />
                  Reset search and sorting
                </button>
              )}
            </div>

            {/* Results header */}
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-heading">
                  Available Study Notes
                </h2>

                {!loading && !error && (
                  <p className="mt-1 text-sm text-muted">
                    {totalCount} {totalCount === 1 ? "note" : "notes"} found
                  </p>
                )}
              </div>

              {!loading && !error && notes.length > 0 && (
                <p className="text-sm text-muted">
                  Showing {(currentPage - 1) * PAGE_SIZE + 1}
                  {" - "}
                  {Math.min(currentPage * PAGE_SIZE, totalCount)}
                  {" of "}
                  {totalCount}
                </p>
              )}
            </div>

            {/* Loading */}
            {loading && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                  <NoteSkeleton key={index} />
                ))}
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="rounded-2xl border border-slate-200 bg-card px-6 py-16 text-center">
                <FileText size={38} className="mx-auto text-muted" />

                <h3 className="mt-4 font-bold text-heading">
                  Unable to load study notes
                </h3>

                <p className="mt-2 text-sm text-body">
                  Something went wrong while fetching your study materials.
                </p>

                <button
                  type="button"
                  onClick={() => setRetryKey((prev) => prev + 1)}
                  className="mt-5 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Notes */}
            {!loading && !error && notes.length > 0 && (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {notes.map((note) => (
                    <DisplayNoteCard key={note.id} note={note} />
                  ))}
                </div>

                {totalPages > 1 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                )}
              </>
            )}

            {/* Empty */}
            {!loading && !error && notes.length === 0 && (
              <EmptyState onReset={() => navigateToStep("subject")} />
            )}
          </>
        )}
      </section>
    </main>
  );
};

export default NotesPage;
