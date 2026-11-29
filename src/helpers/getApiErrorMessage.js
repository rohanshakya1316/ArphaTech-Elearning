export const getApiErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  const firstMessage = (value) => {
    if (typeof value === "string" && value.trim()) return value;
    if (Array.isArray(value)) return value.map(firstMessage).find(Boolean);
    if (value && typeof value === "object") {
      return firstMessage(value.detail) || firstMessage(value.error) || firstMessage(value.message) ||
        Object.values(value).map(firstMessage).find(Boolean);
    }
    return null;
  };
  return firstMessage(error?.response?.data) || fallback;
};
