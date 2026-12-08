export type SseEvent =
  | { type: "token"; text: string }
  | { type: "done"; model?: string }
  | { type: "error"; message: string };

export function createSseParser(onEvent: (event: SseEvent) => void) {
  let buffer = "";
  return (chunk: string) => {
    buffer += chunk;
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) {
      const line = part.split("\n").find((value) => value.startsWith("data: "));
      if (!line) continue;
      try {
        onEvent(JSON.parse(line.slice(6)) as SseEvent);
      } catch {
        // Ignore partial or malformed frames; the next chunk may complete them.
      }
    }
  };
}
