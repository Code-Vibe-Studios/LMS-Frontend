const SIGNED_URL_QUERY_KEYS = new Set([
  "x-amz-algorithm",
  "x-amz-credential",
  "x-amz-date",
  "x-amz-expires",
  "x-amz-signature",
  "x-amz-signedheaders",
]);

function safeParseUrl(rawUrl: string) {
  try {
    return new URL(rawUrl);
  } catch {
    return null;
  }
}

export function isAbsoluteUrl(url: string) {
  return /^https?:\/\//i.test(url);
}

export function isCloudflareR2Host(hostname: string) {
  const normalized = hostname.trim().toLowerCase();
  return (
    normalized.endsWith(".r2.cloudflarestorage.com") ||
    normalized.includes(".r2.dev")
  );
}

export function hasAwsSignatureQuery(url: URL) {
  for (const [key] of url.searchParams.entries()) {
    if (SIGNED_URL_QUERY_KEYS.has(key.trim().toLowerCase())) {
      return true;
    }
  }

  return false;
}

export function isSignedStorageUrl(rawUrl?: string | null) {
  if (!rawUrl || !isAbsoluteUrl(rawUrl)) {
    return false;
  }

  const parsed = safeParseUrl(rawUrl);

  if (!parsed) {
    return false;
  }

  if (isCloudflareR2Host(parsed.hostname)) {
    return true;
  }

  return hasAwsSignatureQuery(parsed);
}

export function sanitizeSignedUrl(rawUrl: string) {
  const parsed = safeParseUrl(rawUrl);

  if (!parsed) {
    throw new Error("Invalid signed URL.");
  }

  return parsed.toString();
}

export function extractFileNameFromSignedUrl(rawUrl: string) {
  const parsed = safeParseUrl(rawUrl);

  if (!parsed) {
    return null;
  }

  const pathParts = parsed.pathname.split("/").filter(Boolean);
  const lastSegment = pathParts[pathParts.length - 1];

  if (!lastSegment) {
    return null;
  }

  try {
    return decodeURIComponent(lastSegment);
  } catch {
    return lastSegment;
  }
}
