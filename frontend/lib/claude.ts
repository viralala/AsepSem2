import { ChatMessage, UserType } from "./types";
import { BACKEND_URL } from "./utils";

export async function sendChatMessage(
  messages: ChatMessage[],
  userType: UserType,
  context?: string
): Promise<string> {
  const res = await fetch(`${BACKEND_URL}/api/v1/chat/message`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, user_type: userType, context }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || "Chat request failed");
  }
  const data = await res.json();
  return data.reply;
}

export async function* streamChatMessage(
  messages: ChatMessage[],
  userType: UserType,
  context?: string
): AsyncGenerator<string> {
  const res = await fetch(`${BACKEND_URL}/api/v1/chat/stream`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, user_type: userType, context }),
  });
  if (!res.ok || !res.body) {
    throw new Error("Stream request failed");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const text = line.slice(6);
        if (text === "[DONE]") return;
        if (text.startsWith("[ERROR]")) throw new Error(text.slice(8));
        yield text;
      }
    }
  }
}
