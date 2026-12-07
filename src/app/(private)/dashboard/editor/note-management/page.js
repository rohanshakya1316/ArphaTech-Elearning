"use client";

import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  Download,
  Eye,
  FileText,
  GraduationCap,
  Pencil,
  RefreshCw,
  User,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { getEditorNotes } from "@/api/notes";
import Pagination from "@/components/Pagination";
import { STATUS_OPTIONS } from "@/constants/noteStatus";
import { getFormattedDateforDisplay } from "@/helpers/getDateUtilities";
import { useInitialData } from "@/hooks/useInitialData";
import NoteDetailsModal from "./_components/NoteDetailsModal";
import { StatCard } from "./_components/StatCard";
import { StatusBadge } from "../_components/StatusBadge";
import { EDITOR_NOTE_CONTENT_MANAGEMENT_ROUTE } from "@/constants/routes";

const PAGE_SIZE = 10;

const selectClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

// Loading skeleton
function TableSkeleton() {
  return (
    <div className="animate-pulse space-y-4 p-5">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4">
          <div className="h-10 w-10 rounded-lg bg-slate-200" />

          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-slate-200" />
            <div className="h-3 w-1/4 rounded bg-slate-100" />
          </div>

          <div className="h-6 w-24 rounded-full bg-slate-200" />
          <div className="h-6 w-20 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

// Main Notes Management Page
const EditorNotesManagementPage = () => {
  const { subjects, classLevels } = useInitialData();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // URL parameters
  const statusParam = searchParams.get("status") || "all";
  const pageParam = searchParams.get("page") || "1";

  const currentPage = Math.max(1, Number.parseInt(pageParam, 10) || 1);

  const statusFilter = STATUS_OPTIONS.some((item) => item.value === statusParam)
    ? statusParam
    : "all";

  const [subjectFilter, setSubjectFilter] = useState("all");
  const [classLevelFilter, setClassLevelFilter] = useState("all");

  // States
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [pagination, setPagination] = useState({
    count: null,
    totalPages: null,
    hasNext: false,
  });

  const [selectedNote, setSelectedNote] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Update URL query parameters
  const updateQueryParams = useCallback(
    (updates) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (!value || value === "all") {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      const query = params.toString();

      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    },
    [pathname, router, searchParams],
  );

  // Status filter change
  const handleStatusChange = (status) => {
    updateQueryParams({
      status: status === "all" ? "" : status,
      page: "1",
    });
  };

  // Pagination handler
  const handlePageChange = (page) => {
    const nextPage = Number(page);

    if (!Number.isInteger(nextPage) || nextPage < 1) {
      return;
    }

    if (pagination.totalPages !== null && nextPage > pagination.totalPages) {
      return;
    }

    if (
      pagination.totalPages === null &&
      !pagination.hasNext &&
      nextPage > currentPage
    ) {
      return;
    }

    updateQueryParams({ page: nextPage });
  };

  const handleEditNote = (note) => {
    router.push(`${EDITOR_NOTE_CONTENT_MANAGEMENT_ROUTE}/${note.id}`);
  };

  // Fetch notes
  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const fetchNotes = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page: currentPage,
        };

        // status filter
        if (statusFilter !== "all") {
          params.status = statusFilter;
        }

        // subject filter
        if (subjectFilter !== "all") {
          params.subject = subjectFilter;
        }

        // Class-level filter
        if (classLevelFilter !== "all") {
          params.class_level = classLevelFilter;
        }

        const response = await getEditorNotes(params, {
          signal: controller.signal,
        });

        if (!active) return;

        // Standard Django REST Framework pagination response
        const { count, next, results } = response.data;

        // Set notes
        setNotes(results || []);

        // Set pagination information
        setPagination({
          count,
          totalPages: Math.ceil(count / PAGE_SIZE),
          hasNext: Boolean(next),
        });
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return;
        }

        if (!active) return;

        setNotes([]);

        setError(
          err.response?.data?.detail ||
            err.response?.data?.message ||
            "Unable to load notes. Please try again.",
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
      controller.abort();
    };
  }, [currentPage, statusFilter, subjectFilter, classLevelFilter, refreshKey]);

  // Pagination display information
  const pageStart = notes.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;

  const pageEnd = (currentPage - 1) * PAGE_SIZE + notes.length;

  return (
    <div className="min-h-screen space-y-6 bg-background p-4 sm:p-2">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-heading sm:text-3xl">
            Notes Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage, monitor and review submitted study materials.
          </p>
        </div>

        <button
          onClick={() => setRefreshKey((prev) => prev + 1)}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Overview statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Notes on this page"
          value={loading ? "..." : notes.length}
          icon={FileText}
          color="bg-primary/10 text-primary"
        />

        <StatCard
          title="Total matching notes"
          value={
            loading
              ? "..."
              : pagination.count !== null
                ? pagination.count.toLocaleString()
                : "—"
          }
          icon={BookOpen}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Current Page"
          value={currentPage}
          icon={CalendarDays}
          color="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Reviews per Page"
          value={PAGE_SIZE}
          icon={GraduationCap}
          color="bg-green-50 text-green-600"
        />
      </div>

      {/* Main container */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Filters */}
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-heading">
                Study Notes from Teachers
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Browse notes by their current status.
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => handleStatusChange(e.target.value)}
              className={selectClass}
            >
              <option value="all">All Notes</option>

              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Class Level Filter */}
            <select
              value={classLevelFilter}
              onChange={(e) => {
                setClassLevelFilter(e.target.value);
                updateQueryParams({ page: "1" });
              }}
              className={selectClass}
            >
              <option value="all">All Class Levels</option>

              {classLevels.map((level) => (
                <option key={level.id} value={level.id}>
                  {level.name}
                </option>
              ))}
            </select>

            {/* Subject Filter */}
            <select
              value={subjectFilter}
              onChange={(e) => {
                setSubjectFilter(e.target.value);
                updateQueryParams({ page: "1" });
              }}
              className={selectClass}
            >
              <option value="all">All Subjects</option>

              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Error state */}
        {error && (
          <div className="m-4 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="mt-0.5 shrink-0 text-red-600" />

              <div>
                <p className="text-sm font-semibold text-red-800">
                  Something went wrong
                </p>

                <p className="mt-1 text-sm text-red-700">{error}</p>
              </div>
            </div>

            <button
              onClick={() => setRefreshKey((prev) => prev + 1)}
              className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Desktop table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-237.5 text-left">
            <thead className="bg-slate-50">
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-4">Note Information</th>
                <th className="px-5 py-4">Academic Details</th>
                <th className="px-5 py-4">Uploaded By</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Created At</th>
                <th className="px-5 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-0">
                    <TableSkeleton />
                  </td>
                </tr>
              ) : error ? null : notes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16 text-center">
                    <FileText size={40} className="mx-auto text-slate-300" />

                    <p className="mt-3 font-semibold text-heading">
                      No notes found
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      There are no notes matching this status.
                    </p>
                  </td>
                </tr>
              ) : (
                notes.map((note) => (
                  <tr key={note.id} className="transition hover:bg-slate-50/80">
                    {/* Note information */}
                    <td className="max-w-70 px-5 py-4">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                          <FileText size={19} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-semibold text-heading">
                            {note.title}
                          </p>

                          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-500">
                            {note.description || "No description"}
                          </p>

                          <span className="mt-1 inline-block text-xs text-slate-400">
                            ID: #{note.id}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Academic details */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-slate-700">
                        {note.subject_name || "—"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {note.class_level_name || "—"}
                        {note.semester_name ? ` • ${note.semester_name}` : ""}
                      </p>
                    </td>

                    {/* Uploaded by */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="rounded-full bg-slate-100 p-2">
                          <User size={14} className="text-slate-500" />
                        </div>

                        <span className="max-w-32.5 truncate text-sm font-medium text-slate-700">
                          {note.uploaded_by_name || "Unknown"}
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <StatusBadge status={note.status} />
                    </td>

                    {/* Created at */}
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-500">
                      {getFormattedDateforDisplay(note.created_at)}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEditNote(note)}
                          title="Edit note"
                          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-primary hover:bg-primary/5 hover:text-primary"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => setSelectedNote(note)}
                          title="View details"
                          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-primary hover:bg-primary/5 hover:text-primary"
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="space-y-3 p-4 md:hidden">
          {loading ? (
            <TableSkeleton />
          ) : error ? null : notes.length === 0 ? (
            <div className="py-12 text-center">
              <FileText size={38} className="mx-auto text-slate-300" />

              <p className="mt-3 font-semibold text-heading">No notes found</p>

              <p className="mt-1 text-sm text-slate-500">
                Try selecting another status.
              </p>
            </div>
          ) : (
            notes.map((note) => (
              <div
                key={note.id}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-primary/30"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                      <FileText size={19} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="line-clamp-2 font-semibold text-heading">
                        {note.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-400">
                        ID: #{note.id}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={note.status} />
                </div>

                <p className="mt-3 line-clamp-2 text-sm text-slate-500">
                  {note.description || "No description"}
                </p>

                {/* Academic information */}
                <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3">
                  <div>
                    <p className="text-xs text-slate-400">Subject</p>

                    <p className="mt-1 truncate text-sm font-medium text-slate-700">
                      {note.subject_name || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Class Level</p>

                    <p className="mt-1 truncate text-sm font-medium text-slate-700">
                      {note.class_level_name || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Uploaded By</p>

                    <p className="mt-1 truncate text-sm font-medium text-slate-700">
                      {note.uploaded_by_name || "—"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Created At</p>

                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {getFormattedDateforDisplay(note.created_at)}
                    </p>
                  </div>
                </div>

                {/* Mobile actions */}
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setSelectedNote(note)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
                  >
                    <Eye size={16} />
                    View Details
                  </button>

                  {note.pdf_url && (
                    <a
                      href={note.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <Download size={16} />
                      PDF
                    </a>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {!loading && !error && notes.length > 0 && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 sm:px-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {/* Showing information */}
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-heading">
                  {pageStart}–{pageEnd}
                </span>
                {pagination.count !== null && (
                  <>
                    {" "}
                    of{" "}
                    <span className="font-semibold text-heading">
                      {pagination.count.toLocaleString()}
                    </span>{" "}
                    notes
                  </>
                )}
              </p>

              {/* Existing shared Pagination component */}
              <Pagination
                currentPage={currentPage}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        )}
      </div>

      {/* Note details modal */}
      {selectedNote && (
        <NoteDetailsModal
          key={selectedNote.id}
          note={selectedNote}
          onClose={() => setSelectedNote(null)}
          onUpdated={async () => {
            setRefreshKey((prev) => prev + 1);
          }}
        />
      )}
    </div>
  );
};

export default EditorNotesManagementPage;
