"use client";

import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  Loader2,
  MessageSquare,
  Save,
  Star,
  User,
  X,
} from "lucide-react";
import { useState } from "react";

import { reviewAndPublishNote } from "@/api/notes";
import { getFormattedDateforDisplay } from "@/helpers/getDateUtilities";
import { StatusBadge } from "../../_components/StatusBadge";
import { STATUS_OPTIONS } from "@/constants/noteStatus";

const formatRating = (rating) => {
  const value = Number(rating);

  return Number.isFinite(value) && value >= 0 ? value.toFixed(1) : "N/A";
};

// Note Details and Review Modal
const NoteDetailsModal = ({ note, onClose, onUpdated }) => {
  const [status, setStatus] = useState(
    () => note?.status || STATUS_OPTIONS[0].value,
  );

  const [editorFeedback, setEditorFeedback] = useState(
    () => note?.editor_feedback || "",
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!note) return null;

  const details = [
    {
      label: "Subject",
      value: note.subject_name,
    },
    {
      label: "Class Level",
      value: note.class_level_name,
    },
    {
      label: "Semester",
      value: note.semester_name,
    },
    {
      label: "Uploaded By",
      value: note.uploaded_by_name,
    },
    {
      label: "Editor",
      value: note.editor_name,
    },
    {
      label: "Created At",
      value: note.created_at
        ? getFormattedDateforDisplay(note.created_at)
        : null,
    },
    {
      label: "Reviewed At",
      value: note.reviewed_at
        ? getFormattedDateforDisplay(note.reviewed_at)
        : null,
    },
  ];

  // Submit review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    if (!status) {
      setError("Please select a note status.");
      return;
    }

    if (status === STATUS_OPTIONS[3].value && !editorFeedback.trim()) {
      setError("Please provide feedback when rejecting a note.");
      return;
    }

    if (status === STATUS_OPTIONS[1].value && !editorFeedback.trim()) {
      setError(
        "Please provide feedback before sending the note for teacher review.",
      );
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const payload = {
        status,
        editor_feedback: editorFeedback.trim(),
      };

      const response = await reviewAndPublishNote(note.id, payload);

      setSuccess("Note review updated successfully.");

      // Notify parent component to refresh notes
      if (onUpdated) {
        await onUpdated(response.data);
      }

      // Close after successful update
      setTimeout(() => {
        onClose();
      }, 800);
    } catch (err) {
      console.error("Note review error:", err);

      setError(
        err.response?.data?.detail ||
          err.response?.data?.message ||
          "Unable to update note review. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-200 p-5 sm:p-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="rounded-xl bg-primary/10 p-3 text-primary">
              <FileText size={23} />
            </div>

            <div className="min-w-0">
              <h2 className="text-lg font-bold text-heading">
                Note Details & Review
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Review the submitted note and update its status.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-40"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <form
          onSubmit={handleReviewSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="space-y-6 overflow-y-auto p-5 sm:p-6">
            {/* Note Information */}
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <StatusBadge status={note.status} />

                <span className="text-xs text-slate-400">ID: #{note.id}</span>
              </div>

              <h3 className="text-xl font-bold text-heading">{note.title}</h3>

              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                {note.description || "No description provided."}
              </p>
            </div>

            {/* Academic Details */}
            <div>
              <h4 className="mb-3 text-sm font-bold text-heading">
                Academic & Submission Details
              </h4>

              <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                {details.map((item) => (
                  <div key={item.label} className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      {item.label}
                    </p>

                    <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-700">
                      {item.value || "Not available"}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Rating and Reviews */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 text-slate-500">
                  <Star size={16} className="text-amber-500" />

                  <span className="text-sm">Average Rating</span>
                </div>

                <p className="mt-2 text-xl font-bold text-heading">
                  {formatRating(note.average_rating)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-2 text-slate-500">
                  <User size={16} />

                  <span className="text-sm">Total Reviews</span>
                </div>

                <p className="mt-2 text-xl font-bold text-heading">
                  {(Number(note.total_reviews) || 0).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Existing Editor Feedback */}
            {note.editor_feedback && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <h4 className="text-sm font-bold text-amber-800">
                  Previous Editor Feedback
                </h4>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-amber-900">
                  {note.editor_feedback}
                </p>
              </div>
            )}

            {/* Note Content */}
            {note.content && (
              <div>
                <h4 className="mb-2 text-sm font-bold text-heading">
                  Note Content
                </h4>

                <div className="max-h-48 overflow-y-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
                  {note.content}
                </div>
              </div>
            )}

            {/* Review Form */}
            <div className="space-y-4 rounded-xl border border-primary/20 bg-primary/3 p-4 sm:p-5">
              <div>
                <div className="flex items-center gap-2">
                  <GraduationCap size={19} className="text-primary" />

                  <h4 className="font-bold text-heading">Editor Review</h4>
                </div>

                <p className="mt-1 text-sm text-slate-500">
                  Update the note status and provide feedback to the uploading
                  teacher.
                </p>
              </div>

              {/* Status Selection */}
              <div>
                <label
                  htmlFor="note-status"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Note Status
                </label>

                <select
                  id="note-status"
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setError("");
                    setSuccess("");
                  }}
                  disabled={submitting}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Editor Feedback */}
              <div>
                <label
                  htmlFor="editor-feedback"
                  className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
                >
                  <MessageSquare size={16} className="text-slate-500" />
                  Feedback for Teacher
                  {(status === STATUS_OPTIONS[3].value ||
                    status === STATUS_OPTIONS[1].value) && (
                    <span className="text-xs font-medium text-red-500">
                      Required
                    </span>
                  )}
                </label>

                <textarea
                  id="editor-feedback"
                  value={editorFeedback}
                  onChange={(e) => {
                    setEditorFeedback(e.target.value);
                    setError("");
                    setSuccess("");
                  }}
                  disabled={submitting}
                  rows={4}
                  placeholder="Provide suggestions, corrections, or explain why this note requires changes..."
                  className="w-full resize-y rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60"
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Your feedback will be associated with this note for the
                  uploading teacher.
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  <AlertCircle size={17} className="mt-0.5 shrink-0" />

                  {error}
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                  <CheckCircle2 size={17} />

                  {success}
                </div>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex flex-col-reverse justify-between gap-3 border-t border-slate-200 bg-white p-4 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            >
              Cancel
            </button>

            <div className="flex flex-col gap-2 sm:flex-row">
              {note.pdf_url && (
                <a
                  href={note.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  <ExternalLink size={16} />
                  Open PDF
                </a>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Update Review
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NoteDetailsModal;
