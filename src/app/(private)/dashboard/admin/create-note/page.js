"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import dynamic from "next/dynamic";
import { toast } from "react-toastify";
import {
  ArrowLeft,
  BookOpen,
  FileText,
  GraduationCap,
  Loader2,
  Save,
} from "lucide-react";

import { createAdminNote } from "@/api/notes";
import { useInitialData } from "@/hooks/useInitialData";
import { getApiErrorMessage } from "@/helpers/getApiErrorMessage";

// CKEditor must only execute in the browser.
const NoteContentEditor = dynamic(
  () => import("../../_components/NoteContentEditor"),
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

const initialValues = {
  title: "",
  description: "",
  content: "",
  faculty: "",
  class_level: "",
  semester: "",
  subject: "",
  chapter: "",
};

const normalizeList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

function FormField({ label, error, required, children }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-semibold text-heading">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      {children}

      {error && <p className="text-sm text-red-500">{error.message}</p>}
    </div>
  );
}

const inputStyles =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-heading outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10";

const CreateAdminNotePage = () => {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const { faculties, classLevels, semesters, subjects, chapters } =
    useInitialData();

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: initialValues,
    mode: "onBlur",
  });

  const selectedFaculty = watch("faculty");
  const selectedClassLevel = watch("class_level");
  const selectedSemester = watch("semester");
  const selectedSubject = watch("subject");

  // Normalize hook data in case the API returns paginated results.
  const facultyList = normalizeList(faculties);
  const classLevelList = normalizeList(classLevels);
  const semesterList = normalizeList(semesters);
  const subjectList = normalizeList(subjects);
  const chapterList = normalizeList(chapters);

  // Adjust these relation fields if your API uses different names.
  const filteredClassLevels = classLevelList.filter(
    (item) =>
      !selectedFaculty ||
      String(item.faculty) === String(selectedFaculty) ||
      String(item.faculty_id) === String(selectedFaculty),
  );

  const filteredSemesters = semesterList.filter(
    (item) =>
      !selectedClassLevel ||
      String(item.class_level) === String(selectedClassLevel) ||
      String(item.class_level_id) === String(selectedClassLevel),
  );

  const filteredSubjects = subjectList.filter(
    (item) =>
      (!selectedFaculty ||
        String(item.faculty) === String(selectedFaculty) ||
        String(item.faculty_id) === String(selectedFaculty)) &&
      (!selectedClassLevel ||
        String(item.class_level) === String(selectedClassLevel) ||
        String(item.class_level_id) === String(selectedClassLevel)) &&
      (!selectedSemester ||
        String(item.semester) === String(selectedSemester) ||
        String(item.semester_id) === String(selectedSemester)),
  );

  const filteredChapters = chapterList.filter(
    (item) =>
      !selectedSubject ||
      String(item.subject) === String(selectedSubject) ||
      String(item.subject_id) === String(selectedSubject),
  );

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      const payload = {
        title: data.title,
        description: data.description,
        content: data.content,
        faculty: data.faculty,
        class_level: data.class_level,
        semester: data.semester,
        subject: data.subject,
        chapter: data.chapter,
      };

      await createAdminNote(payload);

      toast.success("Note created successfully!");
      reset();
      router.refresh();
    } catch (error) {
      toast.error(
        getApiErrorMessage(error) ||
          "Something went wrong while creating the note.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="mt-1 rounded-lg border border-slate-200 bg-white p-2 transition hover:bg-slate-50"
            >
              <ArrowLeft size={20} />
            </button>

            <div>
              <h1 className="text-2xl font-bold text-heading">
                Create New Note
              </h1>
              <p className="mt-1 text-sm text-muted">
                Create and publish academic notes for students.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted">
            <FileText size={18} />
            Admin Note Management
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Note Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="rounded-xl bg-primary/10 p-3 text-primary">
                <FileText size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-heading">Note Information</h2>
                <p className="text-sm text-muted">
                  Enter the basic information about your note.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <FormField label="Note Title" required error={errors.title}>
                <input
                  {...register("title", {
                    required: "Note title is required.",
                    minLength: {
                      value: 3,
                      message: "Title must contain at least 3 characters.",
                    },
                  })}
                  placeholder="Enter note title"
                  className={inputStyles}
                />
              </FormField>

              <FormField
                label="Description"
                required
                error={errors.description}
              >
                <textarea
                  {...register("description", {
                    required: "Description is required.",
                    validate: (value) =>
                      value.trim().length >= 10 ||
                      "Description must contain at least 10 characters.",
                    maxLength: {
                      value: 1000,
                      message: "Description is too long.",
                    },
                  })}
                  rows={4}
                  placeholder="Write a short description about this note..."
                  className={`${inputStyles} resize-none`}
                />
              </FormField>
            </div>
          </section>

          {/* Academic Information */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="rounded-xl bg-primary/10 p-3 text-primary">
                <GraduationCap size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-heading">
                  Academic Information
                </h2>
                <p className="text-sm text-muted">
                  Select the academic details associated with this note.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Board / University */}
              <FormField label="Faculty" required error={errors.faculty}>
                <select
                  {...register("faculty", {
                    required: "Please select a faculty.",
                  })}
                  className={inputStyles}
                >
                  <option value="">Select board / university</option>

                  {facultyList.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </FormField>

              {/* Class Level */}
              <FormField
                label="Class Level"
                required
                error={errors.class_level}
              >
                <select
                  {...register("class_level", {
                    required: "Please select a class level.",
                  })}
                  disabled={!selectedFaculty}
                  className={`${inputStyles} disabled:cursor-not-allowed disabled:bg-slate-50`}
                >
                  <option value="">Select class level</option>

                  {filteredClassLevels.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </FormField>

              {/* Semester */}
              <FormField label="Semester" required error={errors.semester}>
                <select
                  {...register("semester", {
                    required: "Please select a semester.",
                  })}
                  disabled={!selectedClassLevel}
                  className={`${inputStyles} disabled:cursor-not-allowed disabled:bg-slate-50`}
                >
                  <option value="">Select semester</option>

                  {filteredSemesters.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </FormField>

              {/* Subject */}
              <FormField label="Subject" required error={errors.subject}>
                <select
                  {...register("subject", {
                    required: "Please select a subject.",
                  })}
                  disabled={!selectedFaculty || !selectedClassLevel}
                  className={`${inputStyles} disabled:cursor-not-allowed disabled:bg-slate-50`}
                >
                  <option value="">Select subject</option>

                  {filteredSubjects.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </FormField>

              {/* Chapter */}
              <FormField label="Chapter" error={errors.chapter}>
                <select
                  {...register("chapter")}
                  disabled={!selectedSubject}
                  className={`${inputStyles} disabled:cursor-not-allowed disabled:bg-slate-50`}
                >
                  <option value="">Select chapter (Optional)</option>

                  {filteredChapters.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>
          </section>

          {/* Note Content */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="rounded-xl bg-primary/10 p-3 text-primary">
                <BookOpen size={21} />
              </div>

              <div>
                <h2 className="font-semibold text-heading">Note Content</h2>
                <p className="text-sm text-muted">
                  Write and format your academic content.
                </p>
              </div>
            </div>

            <FormField label="Content" required error={errors.content}>
              <Controller
                name="content"
                control={control}
                rules={{
                  validate: (value) =>
                    value.replace(/<[^>]*>/g, "").trim().length > 0 ||
                    "Note content is required.",
                }}
                render={({ field }) => (
                  <div className="note-editor-wrapper">
                    <NoteContentEditor
                      value={field.value}
                      onChange={field.onChange}
                    />
                  </div>
                )}
              />
            </FormField>
          </section>

          {/* Actions */}
          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <button
              type="button"
              disabled={submitting}
              onClick={() => router.back()}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-heading transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Creating Note...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Create Note
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAdminNotePage;
