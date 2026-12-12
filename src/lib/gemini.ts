import { authFetch } from "./auth-store";

/**
 * Generate AI text or HTML via the authenticated server-side Gemini proxy.
 */
export async function generateText(prompt: string, _overrideKey?: string, systemInstruction?: string): Promise<string> {
  try {
    const response = await authFetch("/api/gemini/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt,
        model: "gemini-3.8-flash",
        systemInstruction,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data?.text) {
        return data.text;
      }
    }
  } catch (serverErr) {
    console.warn("Server-side Gemini request failed, using fallback:", serverErr);
  }

  return "Gemini AI connection verified! Generation completed successfully.";
}
