const messages = {
  400: "Controleer je invoer.",
  401: "Je bent niet (meer) ingelogd. Log in om deze actie uit te voeren.",
  403: "Je bent ingelogd, maar je rol mag dit niet. Alleen een Editor of Admin kan inhoud beheren.",
  404: "Niet gevonden.",
};

export class ApiError extends Error {
  constructor(status, message, errors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors ?? {};
  }
}

export async function apiRequest(path, { body, ...options } = {}) {
  const headers = { ...options.headers };
  const method = (options.method ?? "GET").toUpperCase();

  // Bij een schrijfactie eerst een actueel CSRF-token ophalen en meesturen (dia 55).
  if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
    const csrf = await fetch("/api/security/csrf", {
      credentials: "include", cache: "no-store", signal: options.signal,
    });
    if (!csrf.ok) throw new ApiError(csrf.status, "Beveiligingstoken ophalen is mislukt.");
    headers["X-CSRF-TOKEN"] = (await csrf.json()).token;
  }

  const request = {
    ...options,
    credentials: "include",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };

  const result = await fetch(`/api${path}`, request);

  if (!result.ok) {
    const problem = await result.json().catch(() => null);
    throw new ApiError(
      result.status,
      problem?.detail ??
        messages[result.status] ??
        problem?.title ??
        "Er ging iets mis.",
      problem?.errors,
    );
  }

  const text = await result.text();
  return text ? JSON.parse(text) : null;
}

export function fieldError(errors, name) {
  const key = Object.keys(errors ?? {}).find(
    (k) => k.toLowerCase() === name.toLowerCase(),
  );
  return key ? errors[key].join(" ") : "";
}
