"use client";

import { uploadImageInCkEditor } from "@/api/notes";
import config from "@/config/config";
import { CustomUploadAdapterPlugin } from "@/helpers/ckeditor/CustomUploadAdapterPlugin";
import { useAuthStore } from "@/stores/authStore";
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
  SimpleUploadAdapter,
} from "ckeditor5";

import "ckeditor5/ckeditor5.css";

const LICENSE_KEY = "GPL";
const accessToken = useAuthStore.getState().accessToken;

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
      SimpleUploadAdapter,
    ],

    // extraPlugins: [CustomUploadAdapterPlugin],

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
      "uploadImage",
      "|",
      "undo",
      "redo",
    ],

    simpleUpload: {
      uploadUrl: `${config.apiUrl}/api/v1/notes/ckeditor/upload/`,
      headers: accessToken
        ? {
            Authorization: `Bearer ${accessToken}`,
          }
        : {},
    },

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
        "imageStyle:inline",
        "imageStyle:block",
        "imageStyle:alignLeft",
        "imageStyle:alignCenter",
        "imageStyle:alignRight",
        "imageStyle:side",
        "|",
        "resizeImage",
      ],

      styles: [
        "inline",
        "block",
        "side",
        "alignLeft",
        "alignCenter",
        "alignRight",
      ],

      resizeOptions: [
        {
          name: "resizeImage:original",
          label: "Original",
          value: null,
        },
        {
          name: "resizeImage:50",
          label: "50%",
          value: "50",
        },
        {
          name: "resizeImage:75",
          label: "75%",
          value: "75",
        },
      ],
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
