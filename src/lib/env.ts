import { APP_NAME } from "@/lib/constants/app";

export const env = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? APP_NAME,
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080",
} as const;
