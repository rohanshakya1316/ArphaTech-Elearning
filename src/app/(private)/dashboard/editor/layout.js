import { EDITOR_ROLE } from "@/constants/roles";
import DashboardLayout from "../_components/DashboardLayout";

export const metadata = {
  title: "Editor Dashboard",
  description: "Editor Dashboard Page",
};

const EditorDashboardLayout = ({ children }) => {
  return <DashboardLayout role={EDITOR_ROLE}>{children}</DashboardLayout>;
};

export default EditorDashboardLayout;
