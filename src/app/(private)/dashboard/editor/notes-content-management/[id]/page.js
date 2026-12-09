"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";

import { useParams, useRouter } from "next/navigation";

import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Loader2,
  MessageSquare,
  Save
} from "lucide-react";

import { toast } from "react-toastify";

import { getEditorNoteById, reviewAndPublishNote } from "@/api/notes";
import { STATUS_OPTIONS } from "@/constants/noteStatus";
import { EDITOR_NOTE_ROUTE } from "@/constants/routes";
import { getApiErrorMessage } from "@/helpers/getApiErrorMessage";
import { useInitialData } from "@/hooks/useInitialData";
import FeaturedImageUpload from "../../../_components/FeaturedImageUpload";
import { StatusBadge } from "../../_components/StatusBadge";

// CKEditor must only execute in the browser.
const NoteContentEditor = dynamic(
  () => import("../../../_components/NoteContentEditor"),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-87.5 items-center justify-center rounded-xl border border-slate-200 bg-slate-50">
        <Loader2 className="animate-spin text-primary" size={25} />
        <span className="ml-2 text-sm text-slate-500">Loading editor...</span>
      </div>
    ),
  },
);

const initialForm = {
  title: "",
  description: "",
  content: "",
  status: "pending",
  editor_feedback: "",
  semester: "",
};

// Reusable input styles
const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-3 text-sm text-heading outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:bg-slate-50";

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
        <Icon size={19} />
      </div>

      <div>
        <h2 className="font-bold text-heading">{title}</h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
      </div>
    </div>
  );
}

const NoteContentManagementPage = () => {
  const { semesters } = useInitialData();

  const params = useParams();
  const router = useRouter();

  const noteId = params.id;

  const [form, setForm] = useState(initialForm);

  const [featuredImageFile, setFeaturedImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [note, setNote] = useState(null);

  // Release temporary browser preview URLs when they are replaced or the page unmounts.
  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Fetch note details
  useEffect(() => {
    if (!noteId || !semesters?.length) return;

    const controller = new AbortController();
    let active = true;

    const loadPageData = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await getEditorNoteById(noteId, {
          signal: controller.signal,
        });

        if (!active) return;

        const noteData = response?.data || response;

        const selectedSemester = semesters.find(
          (semester) =>
            semester.name.toLowerCase().trim() ===
            noteData.semester_name?.toLowerCase().trim(),
        );

        setNote(noteData);

        setImagePreview(noteData.featured_image_url || "");
        setFeaturedImageFile(null);

        setForm({
          title: noteData.title || "",
          description: noteData.description || "",
          content: noteData.content || "",
          status: noteData.status || "pending",
          editor_feedback: noteData.editor_feedback || "",
          semester: selectedSemester ? selectedSemester.id : "",
        });
      } catch (err) {
        if (err.name === "CanceledError" || err.code === "ERR_CANCELED") {
          return;
        }

        if (!active) return;

        setError(
          err.response?.data?.detail ||
            err.response?.data?.message ||
            "Unable to load note details.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPageData();

    return () => {
      active = false;
      controller.abort();
    };
  }, [noteId, semesters]);

  // Update individual form fields
  const updateField = useCallback((field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }, []);

  // Keep the selected file locally; it will be sent with the note PATCH request.
  const handleImageSelect = useCallback((file) => {
    if (!file) return;
    setImagePreview((previous) => {
      if (previous?.startsWith("blob:")) {
        URL.revokeObjectURL(previous);
      }

      return URL.createObjectURL(file);
    });
    setFeaturedImageFile(file);
  }, []);

  // Form validation
  const validateForm = () => {
    if (!form.title.trim()) {
      toast.error("Note title is required.");
      return false;
    }

    if (!form.description.trim()) {
      toast.error("Note description is required.");
      return false;
    }

    if (!form.content.trim()) {
      toast.error("Note content is required.");
      return false;
    }

    if (!form.semester) {
      toast.error("Please select a semester.");
      return false;
    }

    if (!STATUS_OPTIONS.some((item) => item.value === form.status)) {
      toast.error("Please select a valid status.");
      return false;
    }

    return true;
  };

  // Save note and optional featured image in one multipart PATCH request.
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving || !validateForm()) return;

    const formData = new FormData();
    formData.append("title", form.title.trim());
    formData.append("description", form.description.trim());
    formData.append("content", form.content);
    formData.append("status", form.status);
    formData.append("editor_feedback", form.editor_feedback.trim());
    formData.append("semester", String(Number(form.semester)));

    // Do not send a URL or an empty value. Send the binary file only if replaced.
    if (featuredImageFile) {
      formData.append("featured_image", featuredImageFile);
    }

    const updatedNote = {
      title: form.title.trim(),
      description: form.description.trim(),
      content: form.content,
      status: form.status,
      editor_feedback: form.editor_feedback.trim(),
      semester: Number(form?.semester),
    };

    try {
      setSaving(true);

      const response = await reviewAndPublishNote(noteId, formData);
      const savedNote = response?.data || response;

      toast.success("Note updated successfully!");

      setNote((previous) => ({
        ...previous,
        ...updatedNote,
        ...(savedNote?.featured_image
          ? { featured_image: savedNote.featured_image }
          : {}),
      }));

      // The file has been submitted. Keep the preview visible, but don't resend it.
      setFeaturedImageFile(null);

      // Prefer the persisted image URL if the API returns it.
      if (savedNote?.featured_image) {
        setImagePreview(savedNote.featured_image);
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(error) ||
          "Something went wrong while updating the note.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center">
        <Loader2 size={30} className="animate-spin text-primary" />
        <span className="ml-3 text-sm font-medium text-slate-500">
          Loading note workspace...
        </span>
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">
          <AlertCircle size={27} />
        </div>

        <h2 className="mt-4 text-xl font-bold text-heading">
          Unable to open note
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          {error || "The requested note could not be found."}
        </p>

        <button
          onClick={() => router.push("/dashboard/editor/notes-management")}
          className="mt-6 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          Back to Notes
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-6 bg-background p-4">
      {/* Header */}
      <div>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-heading sm:text-3xl">
              Edit Study Note
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Update note content, academic details and review status.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={form.status} />
            <span className="text-xs text-slate-400">#{note.id}</span>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
          {/* Main editing area */}
          <div className="space-y-6 xl:col-span-2">
            {/* Basic information */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <SectionHeading
                icon={FileText}
                title="Basic Information"
                description="Edit the title and description of your study note."
              />

              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="note-title"
                    className="mb-2 block text-sm font-semibold text-heading"
                  >
                    Note Title
                  </label>

                  <input
                    id="note-title"
                    type="text"
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    placeholder="Enter note title"
                    className={inputClass}
                    maxLength={250}
                  />
                </div>

                <div>
                  <label
                    htmlFor="note-description"
                    className="mb-2 block text-sm font-semibold text-heading"
                  >
                    Description
                  </label>

                  <textarea
                    id="note-description"
                    rows={4}
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Write a short description about this note..."
                    className={`${inputClass} resize-y`}
                  />

                  <p className="mt-2 text-right text-xs text-slate-400">
                    {form.description.length} characters
                  </p>
                </div>
              </div>
            </section>

            {/* Content editor */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <SectionHeading
                icon={BookOpen}
                title="Note Content"
                description="Write and format the educational content using the rich text editor."
              />

              <div className="note-editor-wrapper">
                <NoteContentEditor
                  value={form.content}
                  onChange={(value) => updateField("content", value)}
                />
              </div>

              <p className="mt-3 text-xs text-slate-400">
                Your changes will be saved when you click Update Note.
              </p>
            </section>

            {/* Editor feedback */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <SectionHeading
                icon={MessageSquare}
                title="Editor Feedback"
                description="Provide instructions, review comments or rejection reasons."
              />

              <textarea
                rows={5}
                value={form.editor_feedback}
                onChange={(e) => updateField("editor_feedback", e.target.value)}
                placeholder="Write feedback for the note uploader or teacher..."
                className={`${inputClass} resize-y`}
              />

              <p className="mt-2 text-xs text-slate-400">
                Feedback will be submitted together with the status.
              </p>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Featured image */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <SectionHeading
                icon={ImageIcon}
                title="Thumbnail"
                description="Choose the image displayed on the homepage note card."
              />

              <FeaturedImageUpload
                value={imagePreview}
                onFileSelect={handleImageSelect}
              />
            </section>

            {/* Academic information */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <SectionHeading
                icon={GraduationCap}
                title="Academic Details"
                description="Categorize this note using the available semester."
              />

              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-heading">
                    Subject
                  </label>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-600">
                    {note.subject_name || "Not assigned"}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-heading">
                    Class Level
                  </label>

                  <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm font-medium text-slate-600">
                    {note.class_level_name || "Not assigned"}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="semester"
                    className="mb-2 block text-sm font-semibold text-heading"
                  >
                    Semester <span className="text-red-500">*</span>
                  </label>

                  <select
                    id="semester"
                    name="semester"
                    value={form.semester}
                    onChange={(e) => updateField("semester", e.target.value)}
                    className={inputClass}
                  >
                    <option value="all">Select semester</option>

                    {semesters.map((semester) => (
                      <option key={semester.id} value={semester.id}>
                        {semester.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Review status */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <SectionHeading
                icon={CheckCircle2}
                title="Review Status"
                description="Change the current review state of this note."
              />

              <div className="space-y-3">
                {STATUS_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                      form.status === option.value
                        ? "border-primary bg-primary/5 ring-1 ring-primary/20"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={option.value}
                      checked={form.status === option.value}
                      onChange={() => updateField("status", option.value)}
                      className="mt-1 accent-primary"
                    />

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-heading">
                        {option.label}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {option.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </section>

            {/* Original note information */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="mb-4 text-sm font-bold text-heading">
                Submission Information
              </h3>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                    <GraduationCap size={17} />
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Uploaded By</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {note.uploaded_by_name || "Unknown"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                    <CalendarDays size={17} />
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Created At</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {note.created_at
                        ? new Date(note.created_at).toLocaleDateString()
                        : "Not available"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                    <Clock size={17} />
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Last Reviewed</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {note.reviewed_at
                        ? new Date(note.reviewed_at).toLocaleDateString()
                        : "Not reviewed yet"}
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </aside>
        </div>

        {/* Sticky save footer */}
        <div className="sticky bottom-0 z-20 mt-6 flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-heading">
              Ready to save your changes?
            </p>
            <p className="mt-1 text-xs text-slate-500">
              All updated fields will be submitted together.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => router.push(`${EDITOR_NOTE_ROUTE}`)}
              disabled={saving}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={17} />
                  Update Note
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
export default NoteContentManagementPage;
