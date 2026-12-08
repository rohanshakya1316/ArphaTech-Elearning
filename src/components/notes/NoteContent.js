import DOMPurify from "dompurify";

const NoteContent = ({ content }) => {
  const cleanContent =
    typeof window !== "undefined" ? DOMPurify.sanitize(content || "") : "";

  return (
    <div
      className="
        prose prose-slate max-w-none
        prose-headings:font-bold
        prose-headings:text-heading
        prose-h1:text-3xl
        prose-h2:text-2xl
        prose-h3:text-xl
        prose-p:text-slate-600
        prose-p:leading-8
        prose-a:text-primary
        prose-a:font-medium
        prose-a:underline
        prose-strong:text-heading
        prose-li:text-slate-600
        prose-li:leading-7
        prose-blockquote:border-l-primary
        prose-blockquote:text-slate-600
        prose-table:text-sm
        prose-th:bg-slate-100
        prose-th:text-heading
        prose-td:border-slate-200
        prose-th:border-slate-200
        prose-img:rounded-xl
        prose-img:mx-auto
        prose-hr:border-slate-200
        [&_figure]:my-8
        [&_figcaption]:text-center
        [&_figcaption]:text-sm
        [&_figcaption]:text-slate-400
        [&_pre]:overflow-x-auto
        [&_table]:block
        [&_table]:max-w-full
        [&_table]:overflow-x-auto
      "
      dangerouslySetInnerHTML={{
        __html: cleanContent,
      }}
    />
  );
};

export default NoteContent;
