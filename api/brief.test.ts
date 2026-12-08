import { afterEach, expect, test, vi } from "vitest";
import handler from "./brief";

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.WEB3FORMS_ACCESS_KEY;
});

test("forwards a valid brief to web3forms", async () => {
  process.env.WEB3FORMS_ACCESS_KEY = "test";
  const fetchMock = vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  const req = {
    method: "POST",
    body: { name: "Ada", email: "ada@example.com", business: "Lisbon Roastery", message: "Build it", concept: "Coffee" },
  } as any;
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() } as any;

  await handler(req, res);

  expect(res.status).toHaveBeenCalledWith(200);
  const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
  expect(body.business).toBe("Lisbon Roastery");
  expect(body.replyto).toBe("ada@example.com");
});

test("silently accepts the honeypot", async () => {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() } as any;
  await handler({ method: "POST", body: { _gotcha: "bot" } } as any, res);
  expect(res.status).toHaveBeenCalledWith(200);
});