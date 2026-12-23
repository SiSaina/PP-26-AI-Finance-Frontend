/** Shared API origin, authorization, JSON handling, timeouts and error mapping. */
import { sessionKey, signOut } from "./session.service.ts";

const configuredOrigin = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
const httpOrigin = "http://localhost:5004";
const httpsOrigin = "https://localhost:7031";
let localOrigin: Promise<string> | undefined;

// Probe without credentials. The HTTPS profile redirects HTTP before CORS runs.
async function detectLocalOrigin() {
  try {
    const response = await fetch(httpOrigin + "/api/auth/me", {
      redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(5000),
    });
    if (response.type === "opaqueredirect" || response.status === 307 || response.status === 308) {
      return httpsOrigin;
    }
    return httpOrigin;
  } catch {
    return httpsOrigin;
  }
}

export const documentationUrl = (configuredOrigin || httpOrigin) + "/api";

function getApiOrigin() {
  if (configuredOrigin) return Promise.resolve(configuredOrigin);
  localOrigin ??= detectLocalOrigin();
  return localOrigin;
}

export async function request<T>(path: string, method = "GET", body?: object) {
  const anonymous = ["/api/auth/login", "/api/auth/register", "/openapi/v1.json", "/diagnostics/database"].includes(path);
  const token = anonymous ? null : sessionStorage.getItem(sessionKey);
  const apiOrigin = await getApiOrigin();
  const headers = new Headers({ Accept: "application/json" });
  if (token) headers.set("Authorization", "Bearer " + token);
  const payload = body instanceof FormData ? body : JSON.stringify(body);
  if (typeof payload === "string") headers.set("Content-Type", "application/json");

  let response: Response;
  try {
    response = await fetch(apiOrigin + path, {
      method, headers, body: payload, cache: "no-store", redirect: "error",
      signal: AbortSignal.timeout(path === "/api/ai/extract" ? 105000 : 30000),
    });
  } catch (error) {
    localOrigin = undefined;
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error(method + " " + path + " timed out. Check the server before retrying.");
    }
    if (configuredOrigin) throw new Error("Cannot reach " + apiOrigin + ". Check NEXT_PUBLIC_API_URL and browser access.");
    throw new Error("Cannot reach " + apiOrigin + ". Start npm run dev:api in Frontend/ai or trust the Visual Studio HTTPS certificate. Open Next.js at http://localhost:3000.");
  }

  const status = method + " " + apiOrigin + path + " → " + response.status;
  const json = response.headers.get("content-type")?.includes("json");
  if (!response.ok) {
    if (response.status === 401 && token && sessionStorage.getItem(sessionKey) === token) signOut();
    if (method !== "GET" && path.startsWith("/api/transactions/categories") && response.status === 405)
      throw new Error("The backend does not support this category write operation yet. " + status);
    if (method === "PUT" && /^\/api\/transactions\/\d+$/.test(path) && response.status === 405)
      throw new Error("The backend does not support editing saved transactions yet. " + status);
    if (response.status === 429 && path !== "/api/ai/extract") throw new Error("Too many attempts. Try again in one minute.");
    if (path === "/diagnostics/database" && json)
      throw new Error((await response.json()).message || status);
    if (response.status >= 500 && path !== "/api/ai/extract")
      throw new Error(status + " Check the backend logs, SQL Server and database migrations.");
    const problem = json ? await response.json().catch(() => null) : null;
    const messages = Object.values(problem?.errors ?? {}).flat().join(" ");
    throw new Error(status + " " + (messages || problem?.detail || problem?.title || response.statusText));
  }
  if (response.status !== 204 && !json) throw new Error(status + " Expected JSON.");
  const data: T = response.status === 204 ? undefined : await response.json();
  return { status, data };
}

