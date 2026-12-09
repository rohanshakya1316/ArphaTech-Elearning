"use client";

import { DisplayNoteCard } from "./DisplayNoteCard";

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
