"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import {
  FileText,
  UploadCloud,
  X,
  BookOpen,
  Loader2,
  FileCheck2,
  Eye,
} from "lucide-react";

import BackButton from "@/components/BackButton";
import ComboBox from "@/components/ComboBox";
import { findOptionById } from "@/helpers/finder";
import Link from "next/link";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_DESCRIPTION_WORDS = 100;

const defaultValues = {
  title: "",
  description: "",
  pdf_file: null,
  subject_name: "",
  subjectId: "",
  class_level_name: "",
  class_level_id: "",
  chapter: "",
};

const UploadNoteForm = ({
  note = null,
  onSubmit,
  onCancel,
  subjects = [],
  classLevels = [],
  isEditing = false,
}) => {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues,
  });

  const description = useWatch({
    control,
    name: "description",
    defaultValue: "",
  });

  const selectedFile = useWatch({
    control,
    name: "pdf_file",
  })?.[0];

  const descriptionWordCount =
    description?.trim().split(/\s+/).filter(Boolean).length || 0;

  useEffect(() => {
    if (!isEditing || !note) {
      reset(defaultValues);
      return;
    }

    const selectedSubject = subjects.find(
      (item) =>
        String(item.id) === String(note.subject) ||
        item.name === note.subject_name,
    );

    const selectedClassLevel = classLevels.find(
      (item) =>
        String(item.id) === String(note.class_level) ||
        item.name === note.class_level_name,
    );

    reset({
      title: note.title || "",
      description: note.description || "",

      subject_name: selectedSubject?.name || note.subject_name || "",
      subjectId: selectedSubject?.id ?? "",

      class_level_name: selectedClassLevel?.name || note.class_level_name || "",
      class_level_id: selectedClassLevel?.id ?? "",

      chapter: note.chapter || "",
      pdf_file: null,
    });
  }, [note, subjects, classLevels, isEditing, reset]);

  const handleFormSubmit = async (data) => {
    const formData = new FormData();

    formData.append("title", data.title.trim());
    formData.append("description", data.description.trim());
    formData.append("subject", data.subjectId);
    formData.append("class_level", data.class_level_id);
    formData.append("chapter", data.chapter?.trim() || "");

    // Append PDF only if a new file has been selected.
    if (data.pdf_file?.[0]) {
      formData.append("pdf_file", data.pdf_file[0]);
    }

    const success = await onSubmit(formData);

    if (success) reset();
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="my-4 rounded-xl border border-slate-200 bg-card shadow-sm">
        {/* Header */}
        <div className="border-b border-slate-100 flex items-center justify-between p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-primary/10 p-3">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>

            <div>
              <h2 className="text-xl font-semibold text-heading">
                {isEditing ? "Update Study Note" : "Upload Study Note"}
              </h2>

              <p className="mt-1 text-sm text-body">
                {isEditing
                  ? "Update the details of your study note."
                  : "Upload study materials for students to access."}
              </p>
            </div>
          </div>

          <div className="mb-4">
            <BackButton />
          </div>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-6 p-5 sm:p-6"
        >
          {/* Title */}
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">
              Note Title <span className="text-error">*</span>
            </label>

            <input
              type="text"
              placeholder="Enter note title"
              {...register("title", {
                required: "Please enter the note title.",
                validate: (value) =>
                  value.trim().length > 0 || "Title cannot be empty.",
              })}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-heading outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />

            {errors.title && (
              <p className="mt-1 text-xs text-error">{errors.title.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-sm font-medium text-heading">
                Description <span className="text-error">*</span>
              </label>

              <span
                className={`text-xs ${
                  descriptionWordCount > MAX_DESCRIPTION_WORDS
                    ? "text-error"
                    : "text-muted"
                }`}
              >
                {descriptionWordCount}/{MAX_DESCRIPTION_WORDS} words
              </span>
            </div>

            <textarea
              rows={4}
              placeholder="Write a short description about this note..."
              {...register("description", {
                required: "Please enter a description.",
                validate: (value) => {
                  const trimmed = value.trim();

                  if (!trimmed) {
                    return "Description cannot be empty.";
                  }

                  if (trimmed.length < 10) {
                    return "Description must contain at least 10 characters.";
                  }

                  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

                  return (
                    wordCount <= MAX_DESCRIPTION_WORDS ||
                    "Description cannot exceed 100 words."
                  );
                },
              })}
              className="w-full resize-none rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-heading outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />

            {errors.description && (
              <p className="mt-1 text-xs text-error">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Subject and Class Level */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {/* Subject */}
            <div>
              <label className="mb-2 block text-sm font-medium text-heading">
                Subject <span className="text-error">*</span>
              </label>

              <ComboBox
                control={control}
                setValue={setValue}
                register={register}
                options={subjects}
                mode="dropdown"
                nameField="subject_name"
                idField="subjectId"
                labelKey="name"
                valueKey="id"
                placeholder="Select subject"
                validationRules={{
                  required: "Please select a subject.",
                }}
              />

              {(errors.subject_name || errors.subjectId) && (
                <p className="mt-1 text-xs text-error">
                  {errors.subject_name?.message || errors.subjectId?.message}
                </p>
              )}
            </div>

            {/* Class Level */}
            <div>
              <label className="mb-2 block text-sm font-medium text-heading">
                Class Level <span className="text-error">*</span>
              </label>

              <ComboBox
                control={control}
                setValue={setValue}
                register={register}
                options={classLevels}
                mode="dropdown"
                nameField="class_level_name"
                idField="class_level_id"
                labelKey="name"
                valueKey="id"
                placeholder="Select class level"
                validationRules={{
                  required: "Please select a class level.",
                }}
              />

              {(errors.class_level_name || errors.class_level_id) && (
                <p className="mt-1 text-xs text-error">
                  {errors.class_level_name?.message ||
                    errors.class_level_id?.message}
                </p>
              )}
            </div>
          </div>

          {/* Chapter */}
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">
              Chapter
            </label>

            <input
              type="text"
              placeholder="Enter chapter name"
              {...register("chapter")}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-heading outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>

          {/* PDF Upload */}
          <div>
            <label className="mb-2 block text-sm font-medium text-heading">
              PDF Document {!isEditing && <span className="text-error">*</span>}
            </label>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-8 text-center transition hover:border-primary hover:bg-primary/5">
              <UploadCloud className="mb-3 h-8 w-8 text-primary" />

              <span className="text-sm font-medium text-heading">
                Click to upload your PDF
              </span>

              <span className="mt-1 text-xs text-muted">
                PDF only · Maximum file size 5 MB
              </span>

              <input
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                {...register("pdf_file", {
                  validate: (files) => {
                    const file = files?.[0];

                    if (!file) {
                      return isEditing ? true : "Please upload a PDF document.";
                    }

                    if (file.type !== "application/pdf") {
                      return "Only PDF files are allowed.";
                    }

                    if (file.size > MAX_FILE_SIZE) {
                      return "PDF file size cannot exceed 5 MB.";
                    }

                    return true;
                  },
                })}
              />
            </label>

            {/* Selected new PDF */}
            {selectedFile && (
              <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <FileCheck2 className="h-5 w-5 shrink-0 text-success" />

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-heading">
                      {selectedFile.name}
                    </p>

                    <p className="text-xs text-muted">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setValue("pdf_file", null, {
                      shouldValidate: true,
                    })
                  }
                  className="rounded-md p-2 text-muted transition hover:bg-slate-100 hover:text-error"
                  aria-label="Remove selected PDF"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Existing PDF while editing */}
            {!selectedFile && isEditing && note?.pdf_url && (
              <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="h-5 w-5 shrink-0 text-primary" />

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-heading">
                      {note.pdf_url?.split("/").pop() ||
                        "Existing PDF Document"}
                    </p>
                    <p className="text-xs text-muted">
                      Upload a new file to replace it.
                    </p>
                  </div>
                </div>

                <Link
                  href={note.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex shrink-0 items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium text-primary transition hover:bg-primary/5"
                >
                  <Eye className="h-4 w-4" />
                  View PDF
                </Link>
              </div>
            )}

            {errors.pdf_file && (
              <p className="mt-1 text-xs text-error">
                {errors.pdf_file.message}
              </p>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-body transition hover:bg-slate-50 disabled:opacity-60"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}

              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Update Note"
                  : "Upload Note"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UploadNoteForm;
