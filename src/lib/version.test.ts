import { expect, test } from "vitest";
import { WORKSPACE_VERSION } from "./version";

test("workspace version is defined", () => {
  expect(WORKSPACE_VERSION).toBe("0.1.0");
});
