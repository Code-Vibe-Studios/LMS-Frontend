import { authCookieNames } from "@/lib/auth/cookie-names";

const ONE_WEEK_IN_SECONDS = 60 * 60 * 24 * 7;

function writeCookie(name: string, value: string) {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${ONE_WEEK_IN_SECONDS}; SameSite=Lax`;
}

export function setSessionCookies(token: string, role: string) {
  writeCookie(authCookieNames.accessToken, token);
  writeCookie(authCookieNames.userRole, role);
}

export function clearSessionCookies() {
  if (typeof document === "undefined") {
    return;
  }

  document.cookie = `${authCookieNames.accessToken}=; Path=/; Max-Age=0; SameSite=Lax`;
  document.cookie = `${authCookieNames.userRole}=; Path=/; Max-Age=0; SameSite=Lax`;
}
