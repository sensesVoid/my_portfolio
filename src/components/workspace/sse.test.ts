// src/components/workspace/sse.test.ts
import { expect, test, vi } from "vitest";
import { createSseParser } from "./sse";

test("parses events split across chunks", () => {
  const events: unknown[] = [];
  const parse = createSseParser((event) => events.push(event));
  const first = `data: ${JSON.stringify({ type: "token", text: "root " })}\n\ndata: {"type":"to`;
  parse(first);
  parse(`ken","text":"done"}\n\ndata: {"type":"done"}\n\n`);
  expect(events).toEqual([
    { type: "token", text: "root " },
    { type: "token", text: "done" },
    { type: "done" },
  ]);
});

test("ignores malformed data", () => {
  const handler = vi.fn();
  const parse = createSseParser(handler);
  parse("data: nope\n\n");
  expect(handler).not.toHaveBeenCalled();
});
