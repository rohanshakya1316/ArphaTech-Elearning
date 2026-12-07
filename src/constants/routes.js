export const HOME_ROUTE = "/";

// * Auth Management Routes
export const LOGIN_ROUTE = "/login";
export const REGISTER_ROUTE = "/signup";
export const FORGOT_PASSWORD_ROUTE = "/forgot-password";
export const CHANGE_PASSWORD_ROUTE = "/change-password"; // for authenticated user
export const REGISTER_TEACHER_ROUTE = `${REGISTER_ROUTE}/complete-teacher`;
export const REGISTER_STUDENT_ROUTE = `${REGISTER_ROUTE}/complete-student`;

// * Dashboard Management Routes
export const PROFILE_ROUTE = "/profile";
export const DASHBOARD_ROUTE = "/dashboard";
export const STUDENT_DASHBOARD_ROUTE = `${DASHBOARD_ROUTE}/student`;
export const TEACHER_DASHBOARD_ROUTE = `${DASHBOARD_ROUTE}/teacher`;
export const ADMIN_DASHBOARD_ROUTE = `${DASHBOARD_ROUTE}/admin`;
export const EDITOR_DASHBOARD_ROUTE = `${DASHBOARD_ROUTE}/editor`;

// * Notes Management Routes
export const PUBLIC_NOTE_ROUTE = `/notes`;
export const ADMIN_CREATE_NOTE_ROUTE = `${ADMIN_DASHBOARD_ROUTE}/create-note`;
export const EDITOR_NOTE_ROUTE = `${EDITOR_DASHBOARD_ROUTE}/note-management`;
export const EDITOR_NOTE_CONTENT_MANAGEMENT_ROUTE = `${EDITOR_DASHBOARD_ROUTE}/notes-content-management`;
export const TEACHER_NOTE_ROUTE = `${TEACHER_DASHBOARD_ROUTE}/notes`;
export const TEACHER_NOTE_UPLOAD_ROUTE = `${TEACHER_NOTE_ROUTE}/upload`;

// * Admin Routes
export const USER_MANAGEMENT_ROUTE = `${ADMIN_DASHBOARD_ROUTE}/user-management`;
export const ADD_EDITOR_ROUTE = `${USER_MANAGEMENT_ROUTE}/add`;
export const VERIFY_TEACHER_ROUTE = `${USER_MANAGEMENT_ROUTE}/verify-teacher`;
export const CHAPTER_MANAGEMENT_ROUTE = `${ADMIN_DASHBOARD_ROUTE}/chapter-management`;
export const CLASSLEVEL_MANAGEMENT_ROUTE = `${ADMIN_DASHBOARD_ROUTE}/classlevel-management`;
export const FACULTY_MANAGEMENT_ROUTE = `${ADMIN_DASHBOARD_ROUTE}/board-management`;
export const SEMESTER_MANAGEMENT_ROUTE = `${ADMIN_DASHBOARD_ROUTE}/semester-management`;
export const SCHOOL_MANAGEMENT_ROUTE = `${ADMIN_DASHBOARD_ROUTE}/school-management`;
export const SUBJECT_MANAGEMENT_ROUTE = `${ADMIN_DASHBOARD_ROUTE}/subject-management`;
