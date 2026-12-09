"use client";

import {
  AlertCircle,
  ArrowLeft,
  BookMarked,
  BookOpen,
  CalendarDays,
  Eye,
  GraduationCap,
  RefreshCw,
  Star,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { getPublishedNotesDetailsById } from "@/api/notes";
import Image from "next/image";
import NoteContent from "./NoteContent";
import NoteDetailSkeleton from "./NoteDetailSkeleton";
import { getFormattedDateforDisplay } from "@/helpers/getDateUtilities";

const NoteDetails = ({ id }) => {
  const router = useRouter();

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchNote = async () => {
      try {
        console.log("Inside FetchNote");
        setLoading(true);
        setError("");

        const response = await getPublishedNotesDetailsById(id);
        console.log(response.data);

        if (isMounted) {
          setNote(response.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.detail ||
              "Unable to load this note. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (id) {
      fetchNote();
    }

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) return <NoteDetailSkeleton />;

  if (error || !note) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
          <div className="w-14 h-14 mx-auto rounded-full bg-red-50 flex items-center justify-center">
            <AlertCircle className="text-red-500" size={28} />
          </div>

          <h2 className="text-xl font-bold text-slate-900 mt-5">
            Unable to load note
          </h2>

          <p className="text-sm text-slate-500 mt-2">
            {error || "The requested note could not be found."}
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-lg hover:bg-primary-hover transition"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

          <button
            onClick={() => router.back()}
            className="block mx-auto mt-4 text-sm text-slate-500 hover:text-primary"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const publishedDate = note.published_at
    ? getFormattedDateforDisplay(note.published_at)
    : "Not available";

  return (
    <div className="min-h-screen bg-background pb-12">
      {/* Top navigation */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-primary transition"
            >
              <ArrowLeft size={18} />
              <span>Back to Notes</span>
            </button>

            <div className="flex items-center gap-2 text-primary">
              <BookOpen size={20} />
              <span className="font-bold text-sm hidden sm:block">
                Study Notes
              </span>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Note heading */}
        <section className="mb-8">
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
              {note.subject_name}
            </span>

            <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
              {note.class_level_name}
            </span>

            {note.semester_name && (
              <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                {note.semester_name}
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-heading leading-tight max-w-4xl">
            {note.title}
          </h1>

          {note.description && (
            <p className="mt-4 text-slate-500 text-base sm:text-lg leading-relaxed max-w-4xl">
              {note.description}
            </p>
          )}

          {/* Statistics */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-6 text-sm text-slate-500">
            <div className="flex items-center gap-2">
              <Eye size={17} />
              <span>{note.views} views</span>
            </div>

            <div className="flex items-center gap-2">
              <Star size={17} className="text-amber-500 fill-amber-500" />
              <span>
                {Number(note.average_rating || 0).toFixed(1)} (
                {note.total_reviews} reviews)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <CalendarDays size={17} />
              <span>{publishedDate}</span>
            </div>
          </div>
        </section>

        {/* Content layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] gap-8 items-start">
          {/* Main reading area */}
          <article className="min-w-0 bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            {note.featured_image_url && (
              <div className="w-full bg-slate-100">
                <Image
                  src={note.featured_image_url}
                  width={180}
                  height={180}
                  alt={note.title}
                  className="w-full max-h-105 object-cover"
                />
              </div>
            )}

            <div className="p-5 sm:p-8 lg:p-10">
              <div className="flex items-center gap-2 mb-8 pb-5 border-b border-slate-100">
                <BookOpen size={19} className="text-primary" />
                <h2 className="font-bold text-lg text-heading">Note Content</h2>
              </div>

              <NoteContent content={note.content} />
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-bold text-heading mb-5">Note Information</h3>

              <div className="space-y-5">
                <InfoItem
                  icon={<BookMarked size={18} />}
                  label="Subject"
                  value={note.subject_name}
                />

                <InfoItem
                  icon={<GraduationCap size={18} />}
                  label="Class Level"
                  value={note.class_level_name}
                />

                <InfoItem
                  icon={<BookOpen size={18} />}
                  label="Semester"
                  value={note.semester_name || "Not specified"}
                />

                <InfoItem
                  icon={<Eye size={18} />}
                  label="Total Views"
                  value={note.views?.toLocaleString() || "0"}
                />

                <InfoItem
                  icon={<Star size={18} />}
                  label="Rating"
                  value={`${Number(note.average_rating || 0).toFixed(1)} / 5`}
                />

                <InfoItem
                  icon={<CalendarDays size={18} />}
                  label="Published On"
                  value={publishedDate}
                />
              </div>
            </div>

            <div className="bg-primary rounded-2xl p-6 text-white">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center mb-4">
                <BookOpen size={22} />
              </div>

              <h3 className="font-bold text-lg">Keep Learning!</h3>

              <p className="text-sm text-white/75 mt-2 leading-relaxed">
                Take your time to understand the concepts and make the most of
                your study materials.
              </p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

const InfoItem = ({ icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="w-9 h-9 shrink-0 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
      {icon}
    </div>

    <div className="min-w-0">
      <p className="text-xs text-slate-400 font-medium">{label}</p>
      <p className="text-sm font-semibold text-slate-700 mt-1 wrap-break-word">
        {value || "Not available"}
      </p>
    </div>
  </div>
);

export default NoteDetails;
