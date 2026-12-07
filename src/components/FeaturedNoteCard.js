"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, BookOpen, Eye, Star, CalendarDays } from "lucide-react";
import { getFormattedDateforDisplay } from "@/helpers/getDateUtilities";
import Image from "next/image";

function formatViews(views = 0) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(views);
}

function NoteImage({ src, title }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
      {src && !imageError ? (
        <Image
          src={src}
          alt={title}
          width={200}
          height={200}
          onError={() => setImageError(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-primary/10 via-slate-100 to-amber-100">
          <BookOpen size={48} className="text-primary/50" />
        </div>
      )}

      <div className="absolute left-3 top-3">
        <span className="rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-primary shadow-sm">
          Featured
        </span>
      </div>
    </div>
  );
}

function DisplayNoteCard({ note }) {
  const rating = Number(note.average_rating);
  const hasRating = Number.isFinite(rating) && rating > 0;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-xl hover:shadow-slate-200/60">
      {/* Featured Image */}
      <NoteImage src={note.featured_image_url} title={note.title} />

      <div className="flex flex-1 flex-col p-5">
        {/* Academic Details */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            {note.subject_name}
          </span>

          <span className="text-xs text-slate-500">
            {note.class_level_name}
          </span>
        </div>

        {/* Title and Description */}
        <h3 className="mb-2 line-clamp-2 text-lg font-bold leading-snug text-heading transition-colors group-hover:text-primary">
          {note.title}
        </h3>

        <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-body">
          {note.description}
        </p>

        {/* Semester */}
        {note.semester_name && (
          <p className="mb-4 text-xs font-medium text-muted">
            {note.semester_name}
          </p>
        )}

        {/* Note Statistics */}
        <div className="mt-auto border-t border-slate-100 pt-4">
          <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <Eye size={15} />
              {formatViews(note.views)} views
            </span>

            <span className="flex items-center gap-1.5">
              <Star
                size={15}
                className={hasRating ? "fill-amber-400 text-amber-400" : ""}
              />
              {hasRating ? rating.toFixed(1) : "Not rated"}
              {Number(note.total_reviews) > 0 && ` (${note.total_reviews})`}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs text-muted">
              <CalendarDays size={14} />
              {getFormattedDateforDisplay(note.published_at)}
            </span>

            <Link
              href={`/notes/${note.id}`}
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary transition-all hover:gap-2.5"
            >
              Read Notes
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

const FeaturedNoteCard = ({ notes = [], limit = 4 }) => {
  const featuredNotes = notes.slice(0, limit);

  if (!featuredNotes.length) return null;

  return (
    <section>
      {/* Responsive Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {featuredNotes.map((note) => (
          <DisplayNoteCard key={note.id} note={note} />
        ))}
      </div>
    </section>
  );
};

export default FeaturedNoteCard;
