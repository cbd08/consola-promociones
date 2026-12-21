export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`/api/${endpoint}`, {
    cache: "no-store",
    ...options,
  });

  const result = await response.json().catch(() => null);

  if (!response.ok || !result?.success) {
    throw new ApiClientError(
      result?.message ?? "No se pudo completar la solicitud",
      response.status,
      result?.code,
    );
  }

  return result.data as T;
}

export function apiPost<T>(
  endpoint: string,
  body: unknown,
): Promise<T> {
  return apiFetch<T>(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export function apiPut<T>(
  endpoint: string,
  body: unknown,
): Promise<T> {
  return apiFetch<T>(endpoint, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    return error.message;
  }

  return "No se pudo contactar con el servidor. Intenta nuevamente.";
}