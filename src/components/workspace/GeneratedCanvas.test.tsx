import { render, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { expect, test, vi } from "vitest";
import { GeneratedCanvas } from "./GeneratedCanvas";

vi.mock("@openuidev/react-lang", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@openuidev/react-lang")>();
  return {
    ...actual,
    Renderer: ({ response, onError }: { response: string; onError?: (errors: unknown[]) => void }) => {
      useEffect(() => {
        if (response.startsWith("warn")) {
          onError?.([{ source: "parser", code: "excess-args", message: "one excess argument" }]);
        } else if (response.startsWith("hard") || response.startsWith("blank")) {
          onError?.([{ source: "parser", code: "unknown-component", message: "Unknown component" }]);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [response]);
      return response.startsWith("blank") ? null : <p>Rendered content</p>;
    },
  };
});

function renderCanvas(response: string, onRepair = vi.fn()) {
  render(
    <GeneratedCanvas
      mode="explore"
      response={response}
      isStreaming={false}
      repos={[]}
      onBack={() => undefined}
      onDelete={() => undefined}
      onRegenerate={() => undefined}
      onRepair={onRepair}
    />,
  );
  return onRepair;
}

test("does not repair or warn when only a parser warning was reported", async () => {
  const onRepair = renderCanvas("warn");
  await waitFor(() => expect(screen.getByText("Rendered content")).toBeInTheDocument());
  expect(onRepair).not.toHaveBeenCalled();
  expect(screen.queryByText(/didn't render cleanly/i)).not.toBeInTheDocument();
});

test("keeps a rendered page visible even if a component failed", async () => {
  const onRepair = renderCanvas("hard");
  await waitFor(() => expect(onRepair).toHaveBeenCalledTimes(1));
  await waitFor(() => expect(screen.getByText("Rendered content")).toBeInTheDocument());
  expect(screen.queryByText(/didn't render cleanly/i)).not.toBeInTheDocument();
});

test("shows the fallback only when the canvas stayed empty and repair failed", async () => {
  const onRepair = renderCanvas("blank");
  await waitFor(() => expect(onRepair).toHaveBeenCalledTimes(1));
  expect(await screen.findByText(/didn't render cleanly/i)).toBeInTheDocument();
  expect(onRepair).toHaveBeenCalledTimes(1);
});
