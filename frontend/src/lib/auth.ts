export const DEMO_COOKIE_NAME = "guardrail_demo_session";

export function setDemoSessionCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${DEMO_COOKIE_NAME}=active; path=/; max-age=86400; SameSite=Lax`;
}

export function clearDemoSessionCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${DEMO_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}

export function hasDemoSessionCookie(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split(";")
    .some((part) => part.trim().startsWith(`${DEMO_COOKIE_NAME}=active`));
}
