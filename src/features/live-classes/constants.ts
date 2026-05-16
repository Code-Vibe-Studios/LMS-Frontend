const DEFAULT_LIVE_CLASS_JITSI_DOMAIN = "meet.lms.codevibestudios.com";
const UNMANAGED_PUBLIC_JITSI_DOMAIN = ["meet", "jit", "si"].join(".");

function normalizeJitsiDomain(value?: string | null) {
  const trimmedValue = value?.trim();

  if (!trimmedValue) {
    return "";
  }

  return trimmedValue
    .replace(/^https?:\/\//i, "")
    .replace(/\/.*$/, "")
    .toLowerCase();
}

function normalizeJitsiBaseUrl(value?: string | null) {
  const trimmedValue = value?.trim();

  if (!trimmedValue) {
    return "";
  }

  return trimmedValue.replace(/\/$/, "");
}

function isValidJitsiDomain(value: string) {
  return /^[a-z0-9.-]+(?::\d+)?$/.test(value) && !value.includes("..");
}

export const LIVE_CLASS_JITSI_DOMAIN =
  normalizeJitsiDomain(process.env.NEXT_PUBLIC_JITSI_DOMAIN) ||
  normalizeJitsiDomain(process.env.NEXT_PUBLIC_JITSI_BASE_URL) ||
  DEFAULT_LIVE_CLASS_JITSI_DOMAIN;

export const LIVE_CLASS_JITSI_BASE_URL =
  normalizeJitsiBaseUrl(process.env.NEXT_PUBLIC_JITSI_BASE_URL) ||
  `https://${LIVE_CLASS_JITSI_DOMAIN}`;

export function resolveLiveClassJitsiDomain(backendDomain?: string | null) {
  const normalizedBackendDomain = normalizeJitsiDomain(backendDomain);

  if (
    normalizedBackendDomain &&
    normalizedBackendDomain !== UNMANAGED_PUBLIC_JITSI_DOMAIN &&
    isValidJitsiDomain(normalizedBackendDomain)
  ) {
    return normalizedBackendDomain;
  }

  return LIVE_CLASS_JITSI_DOMAIN;
}

export function validateLiveClassRecordingDomain(domain = LIVE_CLASS_JITSI_DOMAIN) {
  const normalizedDomain = normalizeJitsiDomain(domain);

  if (!normalizedDomain) {
    return {
      domain: "not configured",
      isValid: false,
      message: "Automatic recording requires a configured self-hosted Jitsi/Jibri domain.",
    };
  }

  if (!isValidJitsiDomain(normalizedDomain)) {
    return {
      domain: normalizedDomain,
      isValid: false,
      message: `Automatic recording requires a valid self-hosted Jitsi/Jibri domain. Current Jitsi domain '${normalizedDomain}' is invalid.`,
    };
  }

  if (normalizedDomain === UNMANAGED_PUBLIC_JITSI_DOMAIN) {
    return {
      domain: normalizedDomain,
      isValid: false,
      message: `Automatic recording requires the self-hosted Jitsi/Jibri domain. Current Jitsi domain '${normalizedDomain}' does not support the LMS recording finalize flow.`,
    };
  }

  return {
    domain: normalizedDomain,
    isValid: true,
    message: "Automatic recording domain is configured.",
  };
}

export const RECORDING_STATUS_POLL_INTERVAL_MS = 12_000;
export const RECORDING_STATUS_MAX_POLLS = 30;
