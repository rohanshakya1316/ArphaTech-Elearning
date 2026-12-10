"use client";

import DOMPurify from "isomorphic-dompurify";
import "ckeditor5/ckeditor5-content.css";

const NoteContent = ({ content }) => {
  const sanitizedContent = DOMPurify.sanitize(content || "", {
    USE_PROFILES: { html: true },
    ADD_TAGS: ["figure", "figcaption"],
    ADD_ATTR: ["class", "style"],
  });

  return (
    <article
      className="
        ck-content note-content flow-root
        prose prose-slate max-w-none
        prose-headings:text-heading
        prose-headings:font-bold
        prose-h1:text-3xl
        prose-h2:text-2xl
        prose-h3:text-xl
        prose-p:text-body
        prose-p:leading-8
        prose-a:text-primary
        prose-a:underline
        prose-strong:text-heading
        prose-blockquote:border-l-primary
        prose-blockquote:text-body
        prose-img:my-0
        prose-img:rounded-xl
        prose-img:max-w-full
        prose-img:h-auto
        prose-img:inline-block
        prose-figure:my-0
        prose-figure:inline-block
        prose-table:w-full
        prose-th:bg-background
        prose-th:p-3
        prose-td:p-3
        [&_ul]:list-disc
        [&_ol]:list-decimal
      "
      dangerouslySetInnerHTML={{
        __html: sanitizedContent,
      }}
    />
  );
};

export default NoteContent;
