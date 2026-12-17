type TranslationRequest = {
  model: "gpt-4o" | "gpt-4o-mini";
  messages: { role: "system" | "user"; content: string }[];
};
type TranslationResponse = { choices: { message: { content: string | null } }[] };

// Preserve existing callers without including an API credential in the browser bundle.
export const openai = {
  chat: {
    completions: {
      create: async (request: TranslationRequest): Promise<TranslationResponse> => {
        const response = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(request),
        });
        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          throw new Error(result.error || "번역 요청에 실패했습니다.");
        }
        return response.json();
      },
    },
  },
};
