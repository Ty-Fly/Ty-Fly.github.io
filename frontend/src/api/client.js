const messages = {
  400: "Controleer je invoer.",
  401: "Niet ingelogd.",
  403: "Onvoldoende rechten.",
  404: "Niet gevonden.",
};


export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export async function apiRequest(path, { body, ...options } = {}) {
  const request = {
    ...options, 
    credentials: "include", 
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };

  const result = await fetch(`/api${path}`, request);

  if (!result.ok) {
    const problem = await result.json().catch(() => null);
    throw new ApiError(
      result.status,
      messages[result.status] ?? problem?.title ?? "Er ging iets mis.",
      problem?.errors,
    );
  }

  return result.status === 204 ? null : result.json();
}
