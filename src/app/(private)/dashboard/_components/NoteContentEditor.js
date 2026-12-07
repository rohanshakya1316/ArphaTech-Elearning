"use client";

import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  ClassicEditor,
  Essentials,
  Paragraph,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  BlockQuote,
  Link,
  Image,
  ImageUpload,
  ImageToolbar,
  ImageStyle,
  ImageResize,
  ImageCaption,
  Table,
  TableToolbar,
  Heading,
  Undo,
} from "ckeditor5";

import "ckeditor5/ckeditor5.css";

const LICENSE_KEY = "GPL";

const NoteContentEditor = ({ value, onChange, disabled = false }) => {
  const editorConfig = {
    licenseKey: LICENSE_KEY,

    plugins: [
      Essentials,
      Paragraph,
      Bold,
      Italic,
      Underline,
      Strikethrough,
      List,
      BlockQuote,
      Link,
      Image,
      ImageUpload,
      ImageToolbar,
      ImageStyle,
      ImageResize,
      ImageCaption,
      Table,
      TableToolbar,
      Heading,
      Undo,
    ],

    toolbar: [
      "heading",
      "|",
      "bold",
      "italic",
      "underline",
      "strikethrough",
      "|",
      "bulletedList",
      "numberedList",
      "|",
      "blockQuote",
      "link",
      "|",
      "imageUpload",
      "|",
      "undo",
      "redo",
    ],

    heading: {
      options: [
        {
          model: "paragraph",
          title: "Paragraph",
          class: "ck-heading_paragraph",
        },
        {
          model: "heading1",
          view: "h1",
          title: "Heading 1",
          class: "ck-heading_heading1",
        },
        {
          model: "heading2",
          view: "h2",
          title: "Heading 2",
          class: "ck-heading_heading2",
        },
        {
          model: "heading3",
          view: "h3",
          title: "Heading 3",
          class: "ck-heading_heading3",
        },
        {
          model: "heading4",
          view: "h4",
          title: "Heading 4",
          class: "ck-heading_heading4",
        },
      ],
    },
    image: {
      toolbar: [
        "imageTextAlternative",
        "|",
        "imageStyle:alignLeft",
        "imageStyle:alignRight",
        "imageStyle:alignCenter",
        "imageStyle:side",
      ],
      styles: ["full", "side", "alignLeft", "alignRight", "alignCenter"],
    },

    table: {
      contentToolbar: [
        "tableColumn",
        "tableRow",
        "mergeTableCells",
        "tableProperties",
        "tableCellProperties",
      ],
    },

    placeholder: "Start writing your study notes here...",
  };

  return (
    <div className="note-editor">
      <CKEditor
        editor={ClassicEditor}
        data={value || ""}
        disabled={disabled}
        config={editorConfig}
        onChange={(event, editor) => {
          onChange(editor.getData());
        }}
      />
    </div>
  );
};

export default NoteContentEditor;
