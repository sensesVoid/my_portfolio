import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { BriefModal } from "./BriefModal";
import { openBrief } from "./briefEvents";

afterEach(() => vi.unstubAllGlobals());

test("opens from the generated-page event and submits the concept", async () => {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  const user = userEvent.setup();
  render(<BriefModal />);

  act(() => openBrief({ businessName: "Lisbon Roastery", summary: "Weekly coffee subscription" }));
  expect(screen.getByRole("dialog", { name: /send gerald the brief/i })).toBeInTheDocument();
  expect(screen.getByLabelText(/what do you need/i)).toHaveValue("I want a page like Lisbon Roastery — Weekly coffee subscription.");

  await user.type(screen.getByLabelText(/^name$/i), "Ada");
  await user.type(screen.getByLabelText(/^email$/i), "ada@example.com");
  await user.click(screen.getByRole("button", { name: /send brief/i }));

  await waitFor(() => expect(screen.getByText(/brief sent/i)).toBeInTheDocument());
  const body = JSON.parse((fetchMock.mock.calls[0][1] as RequestInit).body as string);
  expect(body.business).toBe("Lisbon Roastery");
  expect(body.concept).toBe("Weekly coffee subscription");
});