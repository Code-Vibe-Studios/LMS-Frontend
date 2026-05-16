const DEV_API_BASE_URL = "http://localhost:8080";
const PROD_API_BASE_URL = "https://api.lms.codevibestudios.com";

function normalizeBaseUrl(value: string | undefined) {
  const trimmedValue = value?.trim();

  if (!trimmedValue) {
    return undefined;
  }

  return trimmedValue.replace(/\/$/, "");
}

export const API_BASE_URL =
  normalizeBaseUrl(process.env.NEXT_PUBLIC_API_BASE_URL) ??
  (process.env.NODE_ENV === "production" ? PROD_API_BASE_URL : DEV_API_BASE_URL);
