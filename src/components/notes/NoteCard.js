import { PUBLISHED_STATUS, TEACHER_REVIEW_STATUS } from "@/constants/noteStatus";
import { TEACHER_NOTE_ROUTE } from "@/constants/routes";
import { getFormattedDateforDisplay } from "@/helpers/getDateUtilities";
import {
  CalendarDays,
  CheckCircle2,
  FileText,
  GraduationCap,
  MessageSquareText,
  Pencil,
  Trash2,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const NoteCard = ({ note, view, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  const description = note.description || "";

  const statusWithEditNoteDisable = [PUBLISHED_STATUS, TEACHER_REVIEW_STATUS];

  return (
    <article
      className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md ${
        view === "list" ? "flex flex-col" : ""
      }`}
    >
      {/* File Information */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-red-50">
          <div className="flex flex-col items-center text-red-600">
            <FileText size={38} strokeWidth={1.7} />
            <span className="text-[10px] font-bold">PDF</span>
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h2 className="text-base font-bold leading-6 text-slate-900">
              {note.title}
            </h2>

            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                note.status === PUBLISHED_STATUS
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              <CheckCircle2 size={14} />
              {note.status || "Draft"}
            </span>
          </div>

          <p className="mt-1 break-all text-sm font-medium text-slate-800">
            {note.fileName || "No file attached"}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span>PDF Document</span>
            <span>•</span>
            <span>{note.fileSize || "Unknown size"}</span>
          </div>

          <div className="mt-3">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
              <GraduationCap size={16} />
              {note.className || "Not assigned"}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mt-5">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900">
          <FileText size={17} className="text-slate-500" />
          Description
        </h3>

        <p className="text-sm leading-6 text-slate-600">
          {expanded
            ? description
            : `${description.slice(0, 155)}${
                description.length > 155 ? "..." : ""
              }`}

          {description.length > 155 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="ml-1 font-semibold text-primary hover:underline"
            >
              {expanded ? "Show less" : "Read more"}
            </button>
          )}
        </p>
      </div>

      {/* Editor Feedback */}
      <div className="mt-4 rounded-xl bg-indigo-50/80 p-3">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <MessageSquareText size={18} className="text-blue-600" />
          Editor&apos;s Feedback
        </h3>

        <p className="mt-2 pl-7 text-sm leading-5 text-slate-600">
          {note.feedback || "No feedback provided yet."}
        </p>
      </div>

      {/* Footer */}
      <div className="mt-4 flex flex-col gap-4 border-t border-slate-100 pt-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <CalendarDays size={17} />

            <div>
              <span className="block">Created At</span>
              <span className="font-medium text-slate-800">
                {getFormattedDateforDisplay(note.createdAt) || "Unknown"}
              </span>
            </div>
          </div>

          <div className="hidden h-8 w-px bg-slate-200 sm:block" />

          <div className="flex items-center gap-2">
            <UserRound size={17} />

            <span>
              By:{" "}
              <span className="font-medium text-slate-800">
                {note.author || "Unknown"}
              </span>
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 sm:justify-end">
          {!statusWithEditNoteDisable.includes(note.status) && (
            <Link
              href={`${TEACHER_NOTE_ROUTE}/${note.id}/edit`}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 sm:flex-none"
            >
              <Pencil size={16} />
              Edit
            </Link>
          )}

          <button
            type="button"
            onClick={() => onDelete(note)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 sm:flex-none"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      </div>
    </article>
  );
};

export default NoteCard;
