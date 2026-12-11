// src/components/genui/DataComponents.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import {
  ActivityListView, BarChartView, DataTableView, DonutChartView, KpiGridView,
  LeadFormView, LineChartView,
} from "./DataComponents";
import { buildLibrary } from "./BuildLibrary";
import { exploreLibrary } from "./ExploreLibrary";

test("bar chart renders labels, values, and width relative to the max", () => {
  render(<BarChartView title="Orders by day" data={[
    { label: "Mon", value: 25 },
    { label: "Tue", value: 100 },
  ]} />);
  expect(screen.getByRole("heading", { name: "Orders by day" })).toBeInTheDocument();
  expect(screen.getByText("Mon")).toBeInTheDocument();
  expect(screen.getByText("100")).toBeInTheDocument();
  const bars = document.querySelectorAll("li span.block.h-full");
  expect(bars[0]).toHaveStyle({ width: "25%" });
  expect(bars[1]).toHaveStyle({ width: "100%" });
});

test("bar chart shows a sample chip only for concept data", () => {
  const { rerender } = render(<BarChartView data={[{ label: "A", value: 1 }]} sample />);
  expect(screen.getByText("Sample data")).toBeInTheDocument();
  rerender(<BarChartView data={[{ label: "A", value: 1 }]} />);
  expect(screen.queryByText("Sample data")).not.toBeInTheDocument();
});

test("line chart renders polyline points and endpoints", () => {
  const { container } = render(<LineChartView title="Revenue" unit="k" data={[
    { label: "Jan", value: 0 },
    { label: "Feb", value: 10 },
  ]} />);
  expect(screen.getByRole("img", { name: "Revenue" })).toBeInTheDocument();
  expect(container.querySelector("polyline")).not.toBeNull();
  expect(screen.getByText(/Jan · 0 k/)).toBeInTheDocument();
  expect(screen.getByText(/Feb · 10 k/)).toBeInTheDocument();
});

test("donut chart legend shows percentage shares", () => {
  render(<DonutChartView title="Mix" data={[
    { label: "Python", value: 3 },
    { label: "Rust", value: 1 },
  ]} />);
  expect(screen.getByText("Python")).toBeInTheDocument();
  expect(screen.getByText("75%")).toBeInTheDocument();
  expect(screen.getByText("25%")).toBeInTheDocument();
});

test("kpi grid renders values, deltas, and sparklines", () => {
  const { container } = render(<KpiGridView title="This month" items={[
    { label: "Revenue", value: "$12k", delta: "8%", trend: "up", spark: [8, 10, 12] },
    { label: "Orders", value: "312" },
  ]} />);
  expect(screen.getByText("Revenue")).toBeInTheDocument();
  expect(screen.getByText("$12k")).toBeInTheDocument();
  expect(screen.getByText(/8%/)).toBeInTheDocument();
  expect(container.querySelector("polyline")).not.toBeNull();
});

test("data table renders headers and rows with numeric alignment", () => {
  render(<DataTableView title="Top products" caption="Sample data" columns={["Product", "Orders"]} rows={[
    ["Sourdough", "98"],
    ["Croissants", "74"],
  ]} />);
  expect(screen.getByRole("columnheader", { name: "Product" })).toBeInTheDocument();
  expect(screen.getByText("Sourdough")).toBeInTheDocument();
  expect(screen.getByText("Sample data")).toBeInTheDocument();
  const numeric = screen.getByText("98");
  expect(numeric.className).toMatch(/text-right/);
});

test("activity list renders label, meta, and time", () => {
  render(<ActivityListView title="Recent" items={[
    { label: "Order #1", meta: "Catering", time: "09:41" },
  ]} />);
  expect(screen.getByText("Order #1")).toBeInTheDocument();
  expect(screen.getByText("Catering")).toBeInTheDocument();
  expect(screen.getByText("09:41")).toBeInTheDocument();
});

test("lead form echoes entered values on submit and sends nothing", async () => {
  const user = userEvent.setup();
  render(<LeadFormView
    title="Book a table"
    fields={[
      { label: "Name", type: "text", required: true },
      { label: "Email", type: "email", required: true },
      { label: "Guests", type: "select", options: ["2", "4"], required: true },
    ]}
    submitLabel="Request"
  />);
  await user.type(screen.getByLabelText(/^name/i), "Ada");
  await user.type(screen.getByLabelText(/^email/i), "ada@example.com");
  await user.selectOptions(screen.getByLabelText(/^guests/i), "4");
  await user.click(screen.getByRole("button", { name: "Request" }));
  expect(screen.getByText(/demo only/i)).toBeInTheDocument();
  expect(screen.getByText("Ada")).toBeInTheDocument();
  expect(screen.getByText("ada@example.com")).toBeInTheDocument();
  expect(screen.getByText(/nothing was sent/i)).toBeInTheDocument();
});

test("both libraries expose the data components", () => {
  for (const name of ["BarChart", "LineChart", "DonutChart", "KpiGrid", "DataTable", "ActivityList", "LeadForm"]) {
    expect(buildLibrary.components[name], `build ${name}`).toBeDefined();
    expect(exploreLibrary.components[name], `explore ${name}`).toBeDefined();
  }
});
