import config from "@/config/config";
import api from "./api";

const getAllPublishedNotes = async ({
  page = 1,
  search = "",
  subject = "",
  semester = "",
  class_level = "",
  ordering = "",
} = {}) => {
  return await api.get(`${config.apiUrl}/api/v1/notes/`, {
    params: {
      page,
      search: search || undefined,
      subject: subject || undefined,
      semester: semester || undefined,
      class_level: class_level || undefined,
      ordering: ordering || undefined,
    },
  });
};

const getPublishedNotesDetailsById = async (id) => {
  return await api.get(`${config.apiUrl}/api/v1/notes/${id}/`);
};

const deleteNote = async (id) => {
  return await api.delete(`${config.apiUrl}/api/v1/notes/${id}/delete/`);
};

const giveRatingToPublishedNote = async (id, data) => {
  return await api.post(`${config.apiUrl}/api/v1/notes/${id}/rate/`, data);
};

const registerViewForNote = async (id, data) => {
  return await api.post(
    `${config.apiUrl}/api/v1/notes/${id}/register-view/`,
    data,
  );
};

// * Admin Create an instant published note
const createAdminNote = async (data) => {
  return await api.post(`${config.apiUrl}/api/v1/notes/admin/create/`, data);
};

// * Editor Review and Publish Note

const uploadImageInCkEditor = (formData, signal) => {
  return api.post(`http://localhost:8000/api/v1/notes/ckeditor/upload/`, formData, {
    signal,
  });
};

const reviewAndPublishNote = async (id, data) => {
  return await api.patch(
    `${config.apiUrl}/api/v1/notes/editor/${id}/review/`,
    data,
  );
};

const getEditorNoteById = async (id) => {
  return await api.get(`${config.apiUrl}/api/v1/notes/editor/${id}/`);
};

const getOldQuestions = async () => {
  return await api.get(`${config.apiUrl}/api/v1/notes/old-questions/`);
};

const getOldQuestionById = async (id) => {
  return await api.get(`${config.apiUrl}/api/v1/notes/old-questions/${id}/`);
};

const deleteOldQuestion = async (id) => {
  return await api.delete(
    `${config.apiUrl}/api/v1/notes/old-questions/${id}/delete/`,
  );
};

const updateOldQuestion = async (id, data) => {
  return await api.patch(
    `${config.apiUrl}/api/v1/notes/old-questions/${id}/update/`,
    data,
  );
};

const uploadOldQuestion = async (data) => {
  return await api.post(
    `${config.apiUrl}/api/v1/notes/old-questions/create/`,
    data,
  );
};

const getEditorNotes = async (params = {}, config = {}) => {
  return await api.get("/api/v1/notes/editor/list/", {
    ...config,
    params,
  });
};

// * Used for resumitting the notes after rejection
const updateNote = async (id, data) => {
  return await api.patch(
    `${config.apiUrl}/api/v1/notes/teacher/${id}/update/`,
    data,
  );
};

const getAllNotesByTeacher = async () => {
  return await api.get(`${config.apiUrl}/api/v1/notes/teacher/my-notes/`);
};

const getNoteById = async (id) => {
  return await api.get(`${config.apiUrl}/api/v1/notes/teacher/my-notes/${id}/`);
};

const uploadNote = async (data) => {
  return await api.post(`${config.apiUrl}/api/v1/notes/teacher/upload/`, data);
};

export {
  uploadNote,
  updateNote,
  deleteNote,
  getAllNotesByTeacher,
  getNoteById,
  getAllPublishedNotes,
  getPublishedNotesDetailsById,
  getEditorNotes,
  giveRatingToPublishedNote,
  createAdminNote,
  uploadImageInCkEditor,
  reviewAndPublishNote,
  getEditorNoteById,
  registerViewForNote,
  uploadOldQuestion,
  deleteOldQuestion,
  getOldQuestionById,
  getOldQuestions,
  updateOldQuestion,
};
