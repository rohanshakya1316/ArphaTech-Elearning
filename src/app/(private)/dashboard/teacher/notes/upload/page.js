"use client";

import { uploadNote } from "@/api/notes";
import UploadNoteForm from "@/components/notes/UploadNoteForm";
import { getApiErrorMessage } from "@/helpers/getApiErrorMessage";
import { useInitialData } from "@/hooks/useInitialData";
import { toast } from "react-toastify";

const UploadNotePage = () => {
  const { subjects, classLevels } = useInitialData();

  const handleUploadNote = async (formData) => {
    try {
      const response = await uploadNote(formData);

      toast.success(response.data?.message || "Notes uploaded successfully.");

      return true;
    } catch (error) {
      toast.error(getApiErrorMessage(error) || "Notes Upload Failed");

      return false;
    }
  };

  return (
    <UploadNoteForm
      onSubmit={handleUploadNote}
      onCancel={() => window.history.back()}
      classLevels={classLevels}
      subjects={subjects}
    />
  );
};

export default UploadNotePage;
