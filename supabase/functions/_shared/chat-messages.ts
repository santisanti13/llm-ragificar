// Callers may only supply their own turns and earlier answers; the system role belongs to the server.
// Keep free of Deno-only imports so Vitest can load it.
export const CLIENT_CHAT_ROLES = ["user", "assistant"] as const;
export type ClientChatMessage = { role: (typeof CLIENT_CHAT_ROLES)[number]; content: string };

export function sanitizeChatMessages(
  input: unknown,
  { maxMessages = 100, maxChars = 10000 }: { maxMessages?: number; maxChars?: number } = {},
): ClientChatMessage[] {
  if (!Array.isArray(input)) return [];
  const out: ClientChatMessage[] = [];
  for (const m of input) {
    if (!m || typeof m !== "object") continue;
    const { role, content } = m as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") continue;
    if (typeof content !== "string" || !content.trim()) continue;
    out.push({ role, content: content.slice(0, maxChars) });
  }
  return out.slice(-maxMessages);
}
