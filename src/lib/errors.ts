export function getReadableError(error: unknown) {
  if (!error) return "";

  const message =
    error instanceof Error
      ? error.message
      : typeof error === "object" && "message" in error && typeof error.message === "string"
        ? error.message
        : "Something went wrong. Please try again.";

  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes("could not find the table") || normalizedMessage.includes("relation") && normalizedMessage.includes("does not exist")) {
    return "The Supabase database tables are missing. Run supabase/schema.sql in your Supabase SQL editor, then refresh this page.";
  }

  if (normalizedMessage.includes("violates row-level security")) {
    return "Supabase blocked this request with Row Level Security. Make sure you are logged in and the schema policies were created.";
  }

  return message;
}
