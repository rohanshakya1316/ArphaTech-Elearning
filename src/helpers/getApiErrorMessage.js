export const getApiErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  const firstMessage = (value) => {
    if (typeof value === "string" && value.trim()) return value;
    if (Array.isArray(value)) return value.map(firstMessage).find(Boolean);
    if (value && typeof value === "object") {
      return (
        firstMessage(value.detail) ||
        firstMessage(value.error) ||
        firstMessage(value.message) ||
        Object.values(value).map(firstMessage).find(Boolean)
      );
    }
    return null;
  };
  return firstMessage(error?.response?.data) || fallback;
};

export const getApiErrorMessageFromDjango = (
  error,
  fallback = "Something went wrong. Please try again.",
) => {
  // 1. Handle direct string errors or standard JS Error objects without response payloads
  if (typeof error === "string" && error.trim()) return error;

  // 2. Locate the payload across different HTTP clients (Axios, Fetch wrappers, RTK Query)
  const payload = error?.response?.data ?? error?.data ?? error;

  const extractMessage = (value, fieldName = "") => {
    if (!value) return null;

    // Case A: Simple string (e.g., DRF {"detail": "Not found."} or raw HTML 500 error)
    if (typeof value === "string" && value.trim()) {
      // Prevent dumping raw Django HTML debug/500 pages into the UI
      if (
        value.trim().startsWith("<!DOCTYPE") ||
        value.trim().startsWith("<html")
      ) {
        return "Server error occurred. Please try again later.";
      }
      // Optional: Prefix field name for clarity (e.g., "Phone number: Phone number already exists.")
      const cleanField =
        fieldName &&
        !["detail", "error", "message", "non_field_errors"].includes(fieldName)
          ? `${fieldName.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase())}: `
          : "";
      return `${cleanField}${value}`;
    }

    // Case B: Array of errors (e.g., ["Phone number already exists."] or nested serializer list errors)
    if (Array.isArray(value)) {
      for (const item of value) {
        const msg = extractMessage(item, fieldName);
        if (msg) return msg;
      }
      return null;
    }

    // Case C: Object (e.g., {"phone_number": [...]}, {"detail": "..."}, or nested serializer dicts)
    if (typeof value === "object") {
      // Prioritize standard top-level DRF/Django keys first
      const priorityKeys = ["detail", "non_field_errors", "error", "message"];
      for (const key of priorityKeys) {
        if (value[key]) {
          const msg = extractMessage(value[key], key);
          if (msg) return msg;
        }
      }

      // Iterate through field-level or nested errors
      for (const [key, val] of Object.entries(value)) {
        if (priorityKeys.includes(key)) continue;
        const msg = extractMessage(val, key);
        if (msg) return msg;
      }
    }

    return null;
  };

  return (
    extractMessage(payload) ||
    error?.message || // Network errors (e.g., "Network Error" or timeout)
    fallback
  );
};
