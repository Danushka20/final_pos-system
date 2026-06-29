/**
 * URL paths when the app is deployed under public_html/pos (https://domain.com/pos/).
 */
const stripSlash = (s: string) => s.replace(/\/+$/, "");

/** e.g. "/pos" when VITE_APP_BASE_PATH=/pos */
export const APP_BASE = stripSlash(import.meta.env.VITE_APP_BASE_PATH || "");

/** Login: https://finance.skytechsl.com/pos/ */
export const LOGIN_PATH = APP_BASE ? `${APP_BASE}/` : "/";

/** One-time backend API setup (before login) */
export const BACKEND_CONFIGURE_PATH = APP_BASE
  ? `${APP_BASE}/configure`
  : "/configure";

/** In-app routes (pathname from site root) */
export const POS_DASHBOARD = "/pos/dashboard";
export const SUBSCRIPTION_MANAGE = "/pos/settings/subscription/manage";
