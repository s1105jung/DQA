import { z } from "zod";

export const COLORS = ["#38bdf8", "#818cf8", "#34d399", "#fbbf24", "#f87171", "#a78bfa"];

export const chartDefinitions = {
  LineChart: {
    props: z.object({
      title: z.string(),
      data: z.array(z.record(z.string(), z.any())),
      xKey: z.string(),
      yKeys: z.array(z.string()),
      colors: z.array(z.string()).optional(),
      height: z.number().optional(),
    }),
    description: "A line chart for visualizing trends over time",
    example: {
      title: "Request Latency",
      data: [
        { time: "10:00", p95: 120, p99: 200 },
        { time: "10:05", p95: 150, p99: 250 },
        { time: "10:10", p95: 110, p99: 180 },
      ],
      xKey: "time",
      yKeys: ["p95", "p99"],
    },
  },
  BarChart: {
    props: z.object({
      title: z.string(),
      data: z.array(z.record(z.string(), z.any())),
      xKey: z.string(),
      yKeys: z.array(z.string()),
      colors: z.array(z.string()).optional(),
      height: z.number().optional(),
      stacked: z.boolean().optional(),
    }),
    description: "A bar chart for comparing categories",
    example: {
      title: "Errors by Service",
      data: [
        { service: "auth", "4xx": 10, "5xx": 2 },
        { service: "api", "4xx": 25, "5xx": 8 },
        { service: "db", "4xx": 5, "5xx": 12 },
      ],
      xKey: "service",
      yKeys: ["4xx", "5xx"],
      stacked: true,
    },
  },
  AreaChart: {
    props: z.object({
      title: z.string(),
      data: z.array(z.record(z.string(), z.any())),
      xKey: z.string(),
      yKeys: z.array(z.string()),
      colors: z.array(z.string()).optional(),
      height: z.number().optional(),
    }),
    description: "An area chart for visualizing cumulative totals",
    example: {
      title: "Traffic Volume",
      data: [
        { time: "00:00", inbound: 100, outbound: 80 },
        { time: "04:00", inbound: 50, outbound: 40 },
        { time: "08:00", inbound: 300, outbound: 250 },
      ],
      xKey: "time",
      yKeys: ["inbound", "outbound"],
    },
  },
  PieChart: {
    props: z.object({
      title: z.string(),
      data: z.array(z.record(z.string(), z.any())),
      nameKey: z.string(),
      valueKey: z.string(),
      colors: z.array(z.string()).optional(),
      height: z.number().optional(),
    }),
    description: "A pie chart for proportional distribution",
    example: {
      title: "Log Levels Distribution",
      data: [
        { level: "INFO", count: 500 },
        { level: "WARN", count: 150 },
        { level: "ERROR", count: 50 },
      ],
      nameKey: "level",
      valueKey: "count",
    },
  },
  StatCard: {
    props: z.object({
      title: z.string(),
      value: z.union([z.string(), z.number()]),
      change: z.number().optional(),
      changeLabel: z.string().optional(),
      icon: z.string().optional(),
    }),
    description: "A metric card for key performance indicators",
    example: {
      title: "Avg Response Time",
      value: "245ms",
      change: -12.5,
      changeLabel: "vs last hour",
    },
  },
  DataTable: {
    props: z.object({
      title: z.string(),
      data: z.array(z.record(z.string(), z.any())),
      columns: z.array(z.object({
        key: z.string(),
        label: z.string(),
        sortable: z.boolean().optional(),
      })),
    }),
    description: "A data table for detailed log entries",
    example: {
      title: "Recent Errors",
      columns: [
        { key: "timestamp", label: "Timestamp" },
        { key: "level", label: "Level" },
        { key: "message", label: "Message" },
      ],
      data: [
        { timestamp: "2023-10-01 12:00", level: "ERROR", message: "Timeout occurred" },
        { timestamp: "2023-10-01 12:05", level: "CRITICAL", message: "DB Connection lost" },
      ],
    },
  },
};
