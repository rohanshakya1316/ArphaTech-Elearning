// * Notes Status

import { CheckCircle2, Clock, GraduationCap, XCircle } from "lucide-react";

export const TEACHER_REVIEW_STATUS = "Teacher Review";

export const PENDING_STATUS = "Pending Editor Review";

export const PUBLISHED_STATUS = "Published";

export const REJECTED_STATUS = "Rejected";

export const STATUS_OPTIONS = [
  {
    value: "pending",
    label: "Pending",
    description: "Waiting for editor review",
  },
  {
    value: "teacher_review",
    label: "Teacher Review",
    description: "Send the note for teacher approval",
  },
  {
    value: "published",
    label: "Published",
    description: "Make the note available to students",
  },
  {
    value: "rejected",
    label: "Rejected",
    description: "Reject this note submission",
  },
];

export const STATUS_STYLES = {
  pending: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 ring-amber-600/20",
    icon: Clock,
  },
  teacher_review: {
    label: "Teacher Review",
    className: "bg-blue-50 text-blue-700 ring-blue-600/20",
    icon: GraduationCap,
  },
  published: {
    label: "Published",
    className: "bg-green-50 text-green-700 ring-green-600/20",
    icon: CheckCircle2,
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-700 ring-red-600/20",
    icon: XCircle,
  },
};
