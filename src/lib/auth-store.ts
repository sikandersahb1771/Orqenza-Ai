// Clean up any legacy client-stored API keys from browser storage
if (typeof window !== "undefined") {
  try {
    localStorage.removeItem("USER_GEMINI_API_KEY");
  } catch {
    // ignore storage access issues
  }
}

export async function authFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  headers.set("X-Requested-With", "GrowthLens-Client");

  return fetch(input, {
    ...init,
    headers,
  });
}
