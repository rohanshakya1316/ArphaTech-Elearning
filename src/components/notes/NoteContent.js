"use client";

import DOMPurify from "isomorphic-dompurify";

const NoteContent = ({ content }) => {
  const sanitizedContent = DOMPurify.sanitize(content || "", {
    USE_PROFILES: { html: true },
  });

  return (
    <article
      className="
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
        prose-img:rounded-xl
        prose-img:max-w-full
        prose-img:h-auto
        prose-table:w-full
        prose-th:bg-background
        prose-th:p-3
        prose-td:p-3
        [&_figure]:my-8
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
