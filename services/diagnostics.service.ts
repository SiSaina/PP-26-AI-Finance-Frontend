/** Development-only backend compatibility checks. */
import { request } from "./api-client.ts";

/** Check the development OpenAPI document without accessing SQL Server or Gemini. */
export async function testCompatibility() {
  const routes = {
    "/api/auth/register": ["post"],
    "/api/auth/login": ["post"],
    "/api/auth/me": ["get"],
    "/api/accounts": ["get", "post"],
    "/api/accounts/{id}": ["get", "put", "delete"],
    "/api/accounts/{id}/section": ["put"],
    "/api/reports": ["get"],
    "/api/reports/export": ["get"],
    "/api/salary/rules/{sourceAccountId}": ["get","put"],
    "/api/salary/payments": ["get","post"],
    "/api/salary/payments/{id}": ["get"],
    "/api/salary/allocations/{id}/confirm": ["post"],
    "/api/transfers": ["get","post"],
    "/api/salary/report": ["get"],
    "/api/salary/report/export": ["get"],
    "/api/transactions": ["get", "post"],
    "/api/transactions/categories": ["get", "post"],
    "/api/transactions/categories/{id}": ["put", "delete"],
    "/api/transactions/import": ["post"],
    "/api/transactions/{id}": ["put", "delete"],
    "/api/ai/extract": ["post"],
    "/api/ai/extract/batch": ["post"],
  };
  const { status, data } = await request<{ paths: Record<string, Record<string, unknown>> }>("/openapi/v1.json");
  const checks = Object.entries(routes).flatMap(([path, methods]) =>
    methods.map(method => ({
      endpoint: method.toUpperCase() + " " + path,
      available: Boolean(data.paths?.[path]?.[method]),
    }))
  );
  const count = checks.filter(check => check.available).length;
  return { status: status + " · " + count + "/" + checks.length + " API operations found", data: checks };
}

export const diagnosticsService = {
  checkDatabase: () => request<{ message: string }>("/diagnostics/database"),
};
