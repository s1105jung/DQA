import { useState, type ReactNode } from 'react';
import { Responsive, WidthProvider } from 'react-grid-layout';
import { Renderer } from '@json-render/react';
import { LineChart, BarChart, PieChart, StatCard } from '@/catalog/chartComponents';
import { registry } from '@/catalog/registry';
import { useLocalStorage } from '@/hooks/useLocalStorage';

import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';

const ResponsiveGridLayout = WidthProvider(Responsive);

interface Widget {
  id: string;
  type: 'static' | 'ai';
  title: string;
  widgetKey?: string;
  spec?: any;
}

interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface DashboardState {
  widgets: Widget[];
  layouts: Record<string, LayoutItem[]>;
}

const STATIC_WIDGETS: Record<string, { title: string; render: () => ReactNode }> = {
  'error-trends': {
    title: 'Error Trends',
    render: () => (
      <LineChart props={{
        title: "Error Trends (7d)",
        data: [
          { day: "04/14", errors: 620 }, { day: "04/15", errors: 580 },
          { day: "04/16", errors: 890 }, { day: "04/17", errors: 710 },
          { day: "04/18", errors: 550 }, { day: "04/19", errors: 480 },
          { day: "04/20", errors: 640 },
        ],
        xKey: "day", yKeys: ["errors"], height: 200,
      }} />
    ),
  },
  'service-health': {
    title: 'Service Health',
    render: () => (
      <BarChart props={{
        title: "Service Errors",
        data: [
          { service: "Auth", "4xx": 180, "5xx": 45 },
          { service: "Payment", "4xx": 320, "5xx": 120 },
          { service: "User", "4xx": 60, "5xx": 15 },
          { service: "Order", "4xx": 140, "5xx": 55 },
        ],
        xKey: "service", yKeys: ["4xx", "5xx"], stacked: true, height: 200,
      }} />
    ),
  },
  'log-distribution': {
    title: 'Log Distribution',
    render: () => (
      <PieChart props={{
        title: "Log Levels",
        data: [
          { level: "INFO", count: 7500 }, { level: "WARN", count: 1500 },
          { level: "ERROR", count: 700 }, { level: "FATAL", count: 30 },
        ],
        nameKey: "level", valueKey: "count", height: 200,
      }} />
    ),
  },
  'total-requests': {
    title: 'Total Requests',
    render: () => (
      <StatCard props={{ title: "Total Requests", value: "1.2M", change: 12, changeLabel: "vs last week" }} />
    ),
  },
  'error-rate': {
    title: 'Error Rate',
    render: () => (
      <StatCard props={{ title: "Error Rate", value: "0.42%", change: -5, changeLabel: "vs last week" }} />
    ),
  },
};

const MOCK_AI_WIDGETS: Widget[] = [
  {
    id: 'ai-tmpl-1', type: 'ai', title: 'AI: Error Analysis',
    spec: {
      root: "card1",
      elements: {
        card1: { type: "Card", props: { title: "AI Error Analysis" }, children: ["chart1"] },
        chart1: {
          type: "LineChart",
          props: {
            title: "Predicted Error Trend",
            data: [
              { time: "00:00", count: 12 }, { time: "04:00", count: 8 },
              { time: "08:00", count: 35 }, { time: "12:00", count: 90 },
              { time: "16:00", count: 65 }, { time: "20:00", count: 20 },
            ],
            xKey: "time", yKeys: ["count"],
          },
          children: [],
        },
      },
    },
  },
  {
    id: 'ai-tmpl-2', type: 'ai', title: 'AI: Service Comparison',
    spec: {
      root: "card1",
      elements: {
        card1: { type: "Card", props: { title: "Service Latency Comparison" }, children: ["chart1"] },
        chart1: {
          type: "BarChart",
          props: {
            title: "Avg Latency (ms)",
            data: [
              { service: "Auth", latency: 45 }, { service: "Payment", latency: 120 },
              { service: "User", latency: 30 }, { service: "Order", latency: 85 },
            ],
            xKey: "service", yKeys: ["latency"],
          },
          children: [],
        },
      },
    },
  },
];

const DEFAULT_STATE: DashboardState = {
  widgets: [
    { id: 'w1', type: 'static', title: 'Error Trends', widgetKey: 'error-trends' },
    { id: 'w2', type: 'static', title: 'Total Requests', widgetKey: 'total-requests' },
    { id: 'w3', type: 'static', title: 'Error Rate', widgetKey: 'error-rate' },
  ],
  layouts: {
    lg: [
      { i: 'w1', x: 0, y: 0, w: 6, h: 3 },
      { i: 'w2', x: 6, y: 0, w: 3, h: 2 },
      { i: 'w3', x: 9, y: 0, w: 3, h: 2 },
    ],
  },
};

function CustomDashboardPage() {
  const [state, setState] = useLocalStorage<DashboardState>('dqa-custom-dashboard', DEFAULT_STATE);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const addWidget = (template: Widget) => {
    const id = crypto.randomUUID();
    const newWidget: Widget = { ...template, id };

    const lgLayout = state.layouts.lg || [];
    const maxY = lgLayout.reduce((max, l) => Math.max(max, l.y + l.h), 0);

    setState({
      widgets: [...state.widgets, newWidget],
      layouts: {
        ...state.layouts,
        lg: [...lgLayout, { i: id, x: 0, y: maxY, w: 6, h: 3 }],
      },
    });
    setSidebarOpen(false);
  };

  const removeWidget = (id: string) => {
    setState({
      widgets: state.widgets.filter(w => w.id !== id),
      layouts: Object.fromEntries(
        Object.entries(state.layouts).map(([k, v]) => [k, v.filter(l => l.i !== id)])
      ),
    });
  };

  const onLayoutChange = (_current: LayoutItem[], allLayouts: Record<string, LayoutItem[]>) => {
    setState({ ...state, layouts: allLayouts });
  };

  return (
    <div className="relative h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Custom Dashboard</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setSidebarOpen(true)}
            className="px-4 py-2 bg-accent hover:bg-accent/80 text-slate-900 rounded-lg text-sm font-medium transition-colors"
          >
            + Add Widget
          </button>
        </div>
      </div>

      {/* Grid */}
      <ResponsiveGridLayout
        layouts={state.layouts}
        breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
        cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
        rowHeight={120}
        draggableHandle=".widget-drag"
        onLayoutChange={onLayoutChange}
      >
        {state.widgets.map(widget => (
          <div key={widget.id} className="bg-slate-900 border border-slate-800 rounded-xl flex flex-col overflow-hidden">
            <div className="widget-drag h-9 bg-slate-800/80 flex items-center justify-between px-3 cursor-grab active:cursor-grabbing flex-shrink-0">
              <span className="text-xs font-semibold text-slate-400 truncate">{widget.title}</span>
              <button
                onClick={() => removeWidget(widget.id)}
                className="text-slate-500 hover:text-red-400 transition-colors ml-2 flex-shrink-0"
              >
                x
              </button>
            </div>
            <div className="flex-1 p-2 overflow-auto">
              {widget.type === 'static' && widget.widgetKey && STATIC_WIDGETS[widget.widgetKey]?.render()}
              {widget.type === 'ai' && widget.spec && <Renderer registry={registry} spec={widget.spec} />}
            </div>
          </div>
        ))}
      </ResponsiveGridLayout>

      {/* Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 h-full bg-sidebar border-l border-border p-5 flex flex-col overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">Add Widget</h3>
              <button onClick={() => setSidebarOpen(false)} className="text-slate-400 hover:text-white">x</button>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Static Widgets</h4>
                <div className="space-y-2">
                  {Object.entries(STATIC_WIDGETS).map(([key, { title }]) => (
                    <button
                      key={key}
                      onClick={() => addWidget({ id: '', type: 'static', title, widgetKey: key })}
                      className="w-full text-left px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm transition-colors"
                    >
                      {title}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">AI Generated</h4>
                <div className="space-y-2">
                  {MOCK_AI_WIDGETS.map(w => (
                    <button
                      key={w.id}
                      onClick={() => addWidget(w)}
                      className="w-full text-left px-3 py-2 rounded-lg bg-slate-800 hover:bg-purple-900/30 border border-slate-700 hover:border-purple-500/50 text-sm transition-colors"
                    >
                      {w.title}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CustomDashboardPage;
