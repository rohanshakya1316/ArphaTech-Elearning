"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import { getAllNotesByTeacher, deleteNote } from "@/api/notes";
import {
  PUBLISHED_STATUS,
  TEACHER_REVIEW_STATUS,
} from "@/constants/noteStatus";
import {
  TEACHER_NOTE_ROUTE,
  TEACHER_NOTE_UPLOAD_ROUTE,
} from "@/constants/routes";
import { transformNote } from "@/helpers/transformNoteResponse";
import {
  CalendarDays,
  CheckCircle2,
  File,
  FileText,
  GraduationCap,
  LayoutGrid,
  List,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { getFormattedDateforDisplay } from "@/helpers/getDateUtilities";
import NoteCard from "@/components/notes/NoteCard";



// Delete Confirmation Modal
const DeleteNoteModal = ({ note, deleting, onClose, onConfirm }) => {
  if (!note) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !deleting) {
          onClose();
        }
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-note-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2
            id="delete-note-title"
            className="text-lg font-bold text-slate-900"
          >
            Delete Note
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mt-4 text-sm leading-6 text-slate-600">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-slate-900">{note.title}</span>?
          This action cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex min-w-32 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                Delete Note
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

// Main Notes Page
const NotesPage = () => {
  // Notes
  const [notes, setNotes] = useState([]);

  // Search and filters
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [view, setView] = useState("grid");

  // Loading states
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  // Delete confirmation
  const [selectedNote, setSelectedNote] = useState(null);

  // Fetch Notes
  useEffect(() => {
    let isMounted = true;

    const fetchNotes = async () => {
      try {
        setLoading(true);

        const response = await getAllNotesByTeacher();

        const formattedNotes = response.data.map(transformNote);

        if (isMounted) {
          setNotes(formattedNotes);
        }
      } catch (error) {
        console.error("Fetch notes error:", error);

        if (isMounted) {
          toast.error(error.response?.data?.detail || "Failed to fetch notes.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchNotes();

    return () => {
      isMounted = false;
    };
  }, []);

  // Dynamic Filter Options

  const courses = useMemo(
    () => [...new Set(notes.map((note) => note.course).filter(Boolean))],
    [notes],
  );

  const statuses = useMemo(
    () => [...new Set(notes.map((note) => note.status).filter(Boolean))],
    [notes],
  );

  // Search, Filter and Sort
  const filteredNotes = useMemo(() => {
    return notes
      .filter((note) => {
        const title = (note.title || "").toLowerCase();
        const fileName = (note.fileName || "").toLowerCase();
        const searchValue = search.trim().toLowerCase();

        const matchesSearch =
          title.includes(searchValue) || fileName.includes(searchValue);

        const matchesCourse =
          courseFilter === "all" || note.course === courseFilter;

        const matchesStatus =
          statusFilter === "all" || note.status === statusFilter;

        return matchesSearch && matchesCourse && matchesStatus;
      })
      .sort((a, b) => {
        const dateA = new Date(a.createdAt || 0).getTime();
        const dateB = new Date(b.createdAt || 0).getTime();

        return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
      });
  }, [notes, search, courseFilter, statusFilter, sortOrder]);

  // Delete Note
  const handleDelete = async () => {
    if (!selectedNote || deleting) return;

    try {
      setDeleting(true);

      // Call backend API
      await deleteNote(selectedNote.id);

      // Update local state after successful deletion
      setNotes((previous) =>
        previous.filter((note) => note.id !== selectedNote.id),
      );

      toast.success("Note deleted successfully.");

      setSelectedNote(null);
    } catch (error) {
      console.error("Delete note error:", error);

      toast.error(error.response?.data?.detail || "Failed to delete note.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        {/* Page Heading */}
        <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-white">
              <FileText size={28} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-heading sm:text-3xl">
                Course Notes
              </h1>

              <p className="mt-1 text-sm text-slate-500 sm:text-base">
                Manage the notes you have uploaded.
              </p>
            </div>
          </div>

          <Link
            href={TEACHER_NOTE_UPLOAD_ROUTE}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-primary-hover sm:w-auto"
          >
            <Plus size={21} />
            Add Note
          </Link>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_180px_180px_180px_auto]">
            {/* Search */}
            <div className="relative">
              <Search
                size={19}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes by title, file..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
            </div>

            {/* Course Filter */}
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-primary"
            >
              <option value="all">All Courses</option>

              {courses.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-primary"
            >
              <option value="all">All Status</option>

              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            {/* Sorting */}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-primary"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>

            {/* View Toggle */}
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 p-1">
              <button
                type="button"
                onClick={() => setView("grid")}
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                className={`flex flex-1 items-center justify-center rounded-lg p-2.5 transition sm:flex-none ${
                  view === "grid"
                    ? "bg-primary text-white"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                <LayoutGrid size={19} />
              </button>

              <button
                type="button"
                onClick={() => setView("list")}
                aria-label="List view"
                aria-pressed={view === "list"}
                className={`flex flex-1 items-center justify-center rounded-lg p-2.5 transition sm:flex-none ${
                  view === "list"
                    ? "bg-primary text-white"
                    : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                <List size={19} />
              </button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-800">
              {loading ? "..." : filteredNotes.length}
            </span>{" "}
            notes
          </p>
        </div>

        {/* Notes Content */}
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />

            <p className="mt-4 text-sm font-medium text-slate-500">
              Loading notes...
            </p>
          </div>
        ) : filteredNotes.length > 0 ? (
          <div
            className={
              view === "grid"
                ? "grid grid-cols-1 gap-5 xl:grid-cols-2"
                : "flex flex-col gap-4"
            }
          >
            {filteredNotes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                view={view}
                onDelete={setSelectedNote}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center">
            <File size={40} className="mx-auto text-slate-300" />

            <h3 className="mt-4 text-lg font-semibold text-slate-800">
              No notes found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {notes.length === 0
                ? "You haven't uploaded any notes yet."
                : "Try changing your search or filter criteria."}
            </p>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteNoteModal
        note={selectedNote}
        deleting={deleting}
        onClose={() => {
          if (!deleting) {
            setSelectedNote(null);
          }
        }}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default NotesPage;
