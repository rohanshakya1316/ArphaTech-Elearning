// * Dashboard routes as per user roles

import {
  ADMIN_DASHBOARD_ROUTE,
  EDITOR_DASHBOARD_ROUTE,
  STUDENT_DASHBOARD_ROUTE,
  TEACHER_DASHBOARD_ROUTE,
} from "./routes";

export const dashboardRoutes = {
  student: STUDENT_DASHBOARD_ROUTE,
  instructor: TEACHER_DASHBOARD_ROUTE,
  admin: ADMIN_DASHBOARD_ROUTE,
  editor: EDITOR_DASHBOARD_ROUTE,
};
