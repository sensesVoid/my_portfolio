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

test("rejects non-object bodies", async () => {
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() } as any;
  await handler({ method: "POST", body: "name=ada" } as any, res);
  expect(res.status).toHaveBeenCalledWith(400);
});

test("strips control characters and clamps long fields", async () => {
  process.env.WEB3FORMS_ACCESS_KEY = "test";
  const fetchMock = vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  const req = {
    method: "POST",
    body: {
      name: "Ada\r\nBcc: victim@example.com",
      email: "ada@example.com",
      business: "Roastery",
      message: "x".repeat(9000),
      concept: "y".repeat(40000),
    },
  } as any;
  const res = { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() } as any;
  await handler(req, res);
  const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
  expect(body.name).not.toMatch(/[\r\n]/);
  expect(body.message.length).toBe(4000);
  expect(body.concept.length).toBe(30000);
  expect(body.subject).not.toMatch(/[\r\n]/);
});