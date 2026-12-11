// src/components/genui/DataComponents.tsx
"use client";

import { useId, useState } from "react";
import { z } from "zod/v4";
import { defineComponent } from "@openuidev/react-lang";

// Shared data surfaces for both libraries. Colors resolve through the page
// theme variables when present (Build pages) and fall back to the portfolio
// brand tokens (Explore), so the same block works in either root.
const BORDER = "var(--page-border, rgb(var(--brand-border)))";
const ACCENT = "var(--page-accent, rgb(var(--brand-accent)))";
const MUTED = "var(--page-muted, rgb(var(--brand-muted)))";
const DONUT_COLORS = ["#d9482b", "#2f6b4f", "#d9a441", "#3b6ea5", "#7a5ea8", "#8a8f98"];

export type ChartPoint = { label: string; value: number };

function ChartHeader({ title, sample }: { title?: string; sample?: boolean }) {
  if (!title && !sample) return null;
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      {title ? <h3 className="text-base font-medium tracking-tight">{title}</h3> : <span />}
      {sample ? (
        <span className="border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em]" style={{ borderColor: BORDER, color: MUTED }}>
          Sample data
        </span>
      ) : null}
    </div>
  );
}

function formatValue(value: number, unit?: string): string {
  const rounded = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return unit ? `${rounded}${unit.startsWith(" ") ? unit : ` ${unit}`}` : rounded;
}

export function BarChartView({ title, unit, data, sample }: {
  title?: string; unit?: string; data: ChartPoint[]; sample?: boolean;
}) {
  const points = (data ?? []).filter((point) => Number.isFinite(point.value));
  const max = Math.max(1, ...points.map((point) => Math.abs(point.value)));
  return (
    <section className="border p-5" style={{ borderColor: BORDER }}>
      <ChartHeader title={title} sample={sample} />
      <ul className="space-y-2.5">
        {points.map((point) => (
          <li key={point.label} className="flex items-center gap-3 text-sm">
            <span className="w-28 shrink-0 truncate" title={point.label}>{point.label}</span>
            <span className="h-3 flex-1" style={{ background: "var(--page-border, rgb(var(--brand-border) / 0.45))" }}>
              <span
                className="block h-full transition-[width] duration-500"
                style={{ width: `${(Math.abs(point.value) / max) * 100}%`, background: ACCENT }}
              />
            </span>
            <span className="w-16 shrink-0 text-right font-mono text-xs tabular-nums">{formatValue(point.value, unit)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LineChartView({ title, unit, data, sample }: {
  title?: string; unit?: string; data: ChartPoint[]; sample?: boolean;
}) {
  const points = (data ?? []).filter((point) => Number.isFinite(point.value));
  const width = 560;
  const height = 180;
  const pad = 12;
  const values = points.map((point) => point.value);
  const max = values.length ? Math.max(...values) : 1;
  const min = Math.min(0, ...values);
  const range = max - min || 1;
  const coords = points.map((point, index) => {
    const x = points.length === 1 ? width / 2 : pad + (index / (points.length - 1)) * (width - pad * 2);
    const y = height - pad - ((point.value - min) / range) * (height - pad * 2);
    return { x, y, ...point };
  });
  const line = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const area = coords.length > 1 ? `${pad},${height - pad} ${line} ${width - pad},${height - pad}` : "";
  return (
    <section className="border p-5" style={{ borderColor: BORDER }}>
      <ChartHeader title={title} sample={sample} />
      {coords.length > 0 ? (
        <>
          <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img" aria-label={title ?? "Line chart"}>
            {area ? <polygon points={area} fill={ACCENT} opacity="0.14" /> : null}
            {coords.length > 1 ? <polyline points={line} fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" /> : null}
            {coords.map((c) => <circle key={c.label} cx={c.x} cy={c.y} r="4" fill={ACCENT} />)}
          </svg>
          <div className="mt-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.1em]" style={{ color: MUTED }}>
            <span>{coords[0].label} · {formatValue(coords[0].value, unit)}</span>
            {coords.length > 2 ? <span>{coords[Math.floor(coords.length / 2)].label}</span> : null}
            <span>{coords[coords.length - 1].label} · {formatValue(coords[coords.length - 1].value, unit)}</span>
          </div>
        </>
      ) : <p className="text-sm" style={{ color: MUTED }}>No data yet.</p>}
    </section>
  );
}

export function DonutChartView({ title, data, sample }: {
  title?: string; data: ChartPoint[]; sample?: boolean;
}) {
  const points = (data ?? []).filter((point) => Number.isFinite(point.value) && point.value > 0);
  const total = points.reduce((sum, point) => sum + point.value, 0);
  const circumference = 2 * Math.PI * 42;
  let offset = 0;
  return (
    <section className="border p-5" style={{ borderColor: BORDER }}>
      <ChartHeader title={title} sample={sample} />
      <div className="flex flex-wrap items-center gap-5">
        <svg viewBox="0 0 100 100" className="h-28 w-28 shrink-0 -rotate-90" role="img" aria-label={title ?? "Donut chart"}>
          <circle cx="50" cy="50" r="42" fill="none" strokeWidth="16" style={{ stroke: "var(--page-border, rgb(var(--brand-border) / 0.45))" }} />
          {points.map((point, index) => {
            const share = total ? point.value / total : 0;
            const dash = share * circumference;
            const segment = (
              <circle
                key={point.label}
                cx="50" cy="50" r="42" fill="none" strokeWidth="16"
                stroke={DONUT_COLORS[index % DONUT_COLORS.length]}
                strokeDasharray={`${Math.max(0, dash - 1.5)} ${circumference}`}
                strokeDashoffset={-offset}
              />
            );
            offset += dash;
            return segment;
          })}
        </svg>
        <ul className="min-w-40 flex-1 space-y-1.5 text-sm">
          {points.map((point, index) => (
            <li key={point.label} className="flex items-center gap-2">
              <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0" style={{ background: DONUT_COLORS[index % DONUT_COLORS.length] }} />
              <span className="flex-1 truncate">{point.label}</span>
              <span className="font-mono text-xs tabular-nums" style={{ color: MUTED }}>
                {total ? `${Math.round((point.value / total) * 100)}%` : "0%"}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export type Kpi = { label: string; value: string; delta?: string; trend?: "up" | "down" | "flat"; spark?: number[] };

export function KpiGridView({ title, items }: { title?: string; items: Kpi[] }) {
  const arrow = { up: "↑", down: "↓", flat: "→" } as const;
  return (
    <section>
      {title ? <h3 className="mb-3 text-base font-medium tracking-tight">{title}</h3> : null}
      <div className="grid grid-cols-2 gap-px border lg:grid-cols-4" style={{ borderColor: BORDER, background: BORDER }}>
        {(items ?? []).map((item) => {
          const spark = (item.spark ?? []).filter(Number.isFinite);
          const sparkMax = Math.max(1, ...spark);
          const sparkMin = Math.min(0, ...spark);
          const sparkLine = spark.map((v, i) => `${(i / Math.max(1, spark.length - 1)) * 72},${22 - ((v - sparkMin) / (sparkMax - sparkMin || 1)) * 18}`).join(" ");
          return (
            <div key={item.label} className="p-4" style={{ background: "var(--page-bg, rgb(var(--brand-elevated)))" }}>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em]" style={{ color: MUTED }}>{item.label}</p>
              <p className="mt-1.5 text-2xl font-medium tracking-tight tabular-nums">{item.value}</p>
              <div className="mt-1 flex items-center justify-between gap-2">
                {item.delta ? (
                  <span className="font-mono text-[11px] tabular-nums" style={{ color: ACCENT }}>
                    {arrow[item.trend ?? "flat"]} {item.delta}
                  </span>
                ) : <span />}
                {spark.length > 1 ? (
                  <svg viewBox="0 0 72 24" className="h-6 w-16 shrink-0" aria-hidden="true">
                    <polyline points={sparkLine} fill="none" stroke={ACCENT} strokeWidth="1.8" strokeLinejoin="round" />
                  </svg>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

const NUMERIC_CELL = /^[+-]?[$£€¥]?[\d,]+(\.\d+)?(%|k|m)?$/i;

export function DataTableView({ title, caption, columns, rows }: {
  title?: string; caption?: string; columns: string[]; rows: string[][];
}) {
  return (
    <section>
      {title ? <h3 className="mb-3 text-base font-medium tracking-tight">{title}</h3> : null}
      <div className="overflow-x-auto border" style={{ borderColor: BORDER }}>
        <table className="w-full text-left text-sm">
          <thead className="font-mono text-[10px] uppercase tracking-[0.12em]" style={{ color: MUTED, background: "var(--page-border, rgb(var(--brand-elevated)))" }}>
            <tr>
              {(columns ?? []).map((column, index) => (
                <th key={`${column}-${index}`} scope="col" className={`p-3 font-normal ${index > 0 ? "text-right" : ""}`}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(rows ?? []).map((row, rowIndex) => (
              <tr key={rowIndex} className="border-t" style={{ borderColor: BORDER }}>
                {(row ?? []).map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={`p-3 tabular-nums ${cellIndex > 0 && NUMERIC_CELL.test(cell.trim()) ? "text-right font-mono text-[13px]" : ""}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption ? <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em]" style={{ color: MUTED }}>{caption}</p> : null}
    </section>
  );
}

export type ActivityItem = { label: string; meta?: string; time?: string };

export function ActivityListView({ title, items }: { title?: string; items: ActivityItem[] }) {
  return (
    <section className="border p-5" style={{ borderColor: BORDER }}>
      {title ? <h3 className="mb-2 text-base font-medium tracking-tight">{title}</h3> : null}
      <ul>
        {(items ?? []).map((item, index) => (
          <li key={`${item.label}-${index}`} className={`flex items-baseline gap-3 py-2.5 text-sm ${index > 0 ? "border-t" : ""}`} style={index > 0 ? { borderColor: BORDER } : undefined}>
            <span className="min-w-0 flex-1">
              <span className="block truncate">{item.label}</span>
              {item.meta ? <span className="block truncate text-xs" style={{ color: MUTED }}>{item.meta}</span> : null}
            </span>
            {item.time ? <span className="shrink-0 font-mono text-[11px] tabular-nums" style={{ color: MUTED }}>{item.time}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export type LeadField = {
  label: string;
  type: "text" | "email" | "tel" | "number" | "textarea" | "select";
  placeholder?: string;
  required?: boolean;
  options?: string[];
};

export function LeadFormView({ title, body, fields, submitLabel }: {
  title: string; body?: string; fields: LeadField[]; submitLabel: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [sent, setSent] = useState<{ label: string; value: string }[] | null>(null);
  const inputClass = "w-full border bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--page-accent,rgb(var(--brand-accent)))]";
  return (
    <section className="border p-5" style={{ borderColor: ACCENT }}>
      <h3 className="text-xl font-medium tracking-tight">{title}</h3>
      {body ? <p className="mt-1 max-w-lg text-sm leading-relaxed" style={{ color: MUTED }}>{body}</p> : null}
      {sent ? (
        <div className="mt-4" role="status">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: ACCENT }}>Received — demo only</p>
          <dl className="mt-3 space-y-1.5 text-sm">
            {sent.map((entry) => (
              <div key={entry.label} className="flex gap-2">
                <dt style={{ color: MUTED }}>{entry.label}:</dt>
                <dd className="min-w-0 truncate">{entry.value || "—"}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs leading-relaxed" style={{ color: MUTED }}>
            Concept form — nothing was sent. Wire it to an inbox or CRM to go live.
          </p>
        </div>
      ) : (
        <form
          className="mt-4 grid gap-3 sm:grid-cols-2"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            setSent((fields ?? []).map((field) => ({
              label: field.label,
              value: String(data.get(field.label) ?? ""),
            })));
          }}
        >
          {(fields ?? []).map((field, index) => {
            const id = `${uid}-${index}`;
            const wide = field.type === "textarea";
            return (
              <div key={`${field.label}-${index}`} className={wide ? "sm:col-span-2" : ""}>
                <label htmlFor={id} className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.12em]" style={{ color: MUTED }}>
                  {field.label}{field.required ? " *" : ""}
                </label>
                {field.type === "textarea" ? (
                  <textarea id={id} name={field.label} rows={3} required={field.required} placeholder={field.placeholder} className={inputClass} />
                ) : field.type === "select" ? (
                  <select id={id} name={field.label} required={field.required} className={inputClass} defaultValue="">
                    <option value="" disabled>{field.placeholder ?? "Choose…"}</option>
                    {(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                ) : (
                  <input id={id} name={field.label} type={field.type} required={field.required} placeholder={field.placeholder} className={inputClass} />
                )}
              </div>
            );
          })}
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90"
              style={{ background: ACCENT, color: "var(--page-bg, rgb(var(--brand-bg)))", borderRadius: "var(--page-radius, 2px)" }}
            >
              {submitLabel}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

const chartPoint = z.object({ label: z.string(), value: z.coerce.number() });

export const BarChart = defineComponent({
  name: "BarChart",
  description: "Horizontal bar chart from labeled numeric values (numbers unquoted). Use for rankings, comparisons by category, and totals. unit is a suffix like '%' or ' orders'. Set sample=true when the numbers are illustrative concept data the visitor did not supply.",
  props: z.object({
    data: z.array(chartPoint),
    title: z.string().optional(),
    unit: z.string().optional(),
    sample: z.boolean().optional(),
  }),
  component: ({ props }) => <BarChartView {...props} />,
});

export const LineChart = defineComponent({
  name: "LineChart",
  description: "Line/area chart over ordered points such as months or weeks (numbers unquoted). Use for trends over time. Set sample=true when the numbers are illustrative concept data the visitor did not supply.",
  props: z.object({
    data: z.array(chartPoint),
    title: z.string().optional(),
    unit: z.string().optional(),
    sample: z.boolean().optional(),
  }),
  component: ({ props }) => <LineChartView {...props} />,
});

export const DonutChart = defineComponent({
  name: "DonutChart",
  description: "Donut chart of category shares (numbers unquoted); legend shows percentages. Use for composition such as traffic sources or language mix. Set sample=true for illustrative concept data.",
  props: z.object({
    data: z.array(chartPoint),
    title: z.string().optional(),
    sample: z.boolean().optional(),
  }),
  component: ({ props }) => <DonutChartView {...props} />,
});

export const KpiGrid = defineComponent({
  name: "KpiGrid",
  description: "Grid of KPI stat cells: label, value, optional delta with trend (up/down/flat) and optional sparkline numbers. Use at the top of dashboards. Only use real visitor numbers unless captioning sample data nearby.",
  props: z.object({
    items: z.array(z.object({
      label: z.string(),
      value: z.string(),
      delta: z.string().optional(),
      trend: z.enum(["up", "down", "flat"]).optional(),
      spark: z.array(z.coerce.number()).optional(),
    })),
    title: z.string().optional(),
  }),
  component: ({ props }) => <KpiGridView {...props} />,
});

export const DataTable = defineComponent({
  name: "DataTable",
  description: "Generic data table: column headers plus rows of cell strings. Numeric-looking cells right-align automatically. Use for records, rankings, schedules, and dashboard tables. Put 'Sample data' in caption when rows are illustrative.",
  props: z.object({
    columns: z.array(z.string()),
    rows: z.array(z.array(z.string())),
    title: z.string().optional(),
    caption: z.string().optional(),
  }),
  component: ({ props }) => <DataTableView {...props} />,
});

export const ActivityList = defineComponent({
  name: "ActivityList",
  description: "Recent-activity/event list with label, optional meta line, and optional time. Use in dashboards for latest bookings, orders, signups, or updates.",
  props: z.object({
    items: z.array(z.object({ label: z.string(), meta: z.string().optional(), time: z.string().optional() })),
    title: z.string().optional(),
  }),
  component: ({ props }) => <ActivityListView {...props} />,
});

export const LeadForm = defineComponent({
  name: "LeadForm",
  description: "Working demo form: labeled fields (text/email/tel/number/textarea/select), native validation, and an inline confirmation echoing what was entered. Nothing is sent anywhere — it shows the form concept. Use for contact, booking, signup, and enquiry forms.",
  props: z.object({
    title: z.string(),
    body: z.string().optional(),
    fields: z.array(z.object({
      label: z.string(),
      type: z.enum(["text", "email", "tel", "number", "textarea", "select"]),
      placeholder: z.string().optional(),
      required: z.boolean().optional(),
      options: z.array(z.string()).optional(),
    })),
    submitLabel: z.string(),
  }),
  component: ({ props }) => <LeadFormView {...props} />,
});
