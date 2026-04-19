import {
  LineChart as ReLineChart, Line, BarChart as ReBarChart, Bar,
  AreaChart as ReAreaChart, Area, PieChart as RePieChart, Pie,
  Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { COLORS } from "./chartDefinitions";

interface ChartProps {
  props: Record<string, any>;
  [key: string]: any;
}

export function LineChart({ props }: ChartProps) {
  const { title, data, xKey, yKeys, colors = COLORS, height = 300 } = props;
  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
      <h3 className="text-slate-300 text-sm font-medium mb-4">{title}</h3>
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <ReLineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey={xKey} stroke="#64748b" fontSize={12} />
            <YAxis stroke="#64748b" fontSize={12} />
            <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
            <Legend />
            {yKeys.map((key: string, i: number) => (
              <Line key={key} type="monotone" dataKey={key} stroke={colors[i % colors.length]} strokeWidth={2} dot={false} />
            ))}
          </ReLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function BarChart({ props }: ChartProps) {
  const { title, data, xKey, yKeys, colors = COLORS, height = 300, stacked = false } = props;
  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
      <h3 className="text-slate-300 text-sm font-medium mb-4">{title}</h3>
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <ReBarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey={xKey} stroke="#64748b" fontSize={12} />
            <YAxis stroke="#64748b" fontSize={12} />
            <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
            <Legend />
            {yKeys.map((key: string, i: number) => (
              <Bar key={key} dataKey={key} fill={colors[i % colors.length]} stackId={stacked ? "a" : undefined} />
            ))}
          </ReBarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function AreaChart({ props }: ChartProps) {
  const { title, data, xKey, yKeys, colors = COLORS, height = 300 } = props;
  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
      <h3 className="text-slate-300 text-sm font-medium mb-4">{title}</h3>
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <ReAreaChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey={xKey} stroke="#64748b" fontSize={12} />
            <YAxis stroke="#64748b" fontSize={12} />
            <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
            <Legend />
            {yKeys.map((key: string, i: number) => (
              <Area key={key} type="monotone" dataKey={key} stroke={colors[i % colors.length]} fill={colors[i % colors.length]} fillOpacity={0.3} />
            ))}
          </ReAreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function PieChart({ props }: ChartProps) {
  const { title, data, nameKey, valueKey, colors = COLORS, height = 300 } = props;
  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
      <h3 className="text-slate-300 text-sm font-medium mb-4">{title}</h3>
      <div style={{ width: '100%', height }}>
        <ResponsiveContainer>
          <RePieChart>
            <Pie data={data} dataKey={valueKey} nameKey={nameKey} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5}>
              {data.map((_: unknown, index: number) => (
                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
            <Legend />
          </RePieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function StatCard({ props }: ChartProps) {
  const { title, value, change, changeLabel, icon } = props;
  const isPositive = change && change > 0;
  return (
    <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl flex flex-col justify-between">
      <div className="flex justify-between items-start mb-2">
        <span className="text-slate-400 text-sm font-medium">{title}</span>
        {icon && <span className="text-slate-500 text-xs">{icon}</span>}
      </div>
      <div>
        <div className="text-2xl font-bold text-slate-100">{value}</div>
        {change !== undefined && (
          <div className={`text-xs mt-1 flex items-center ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
            <span className="mr-1">{isPositive ? '+' : ''}{change}%</span>
            <span className="text-slate-500">{changeLabel}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export function DataTable({ props }: ChartProps) {
  const { title, data, columns } = props;
  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      <h3 className="text-slate-300 text-sm font-medium mb-4">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-400 border-b border-slate-800">
            <tr>
              {columns.map((col: { key: string; label: string }) => (
                <th key={col.key} className="px-4 py-3 font-medium">{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {data.map((row: Record<string, unknown>, idx: number) => (
              <tr key={idx} className="text-slate-300 hover:bg-slate-800/50 transition-colors">
                {columns.map((col: { key: string; label: string }) => (
                  <td key={col.key} className="px-4 py-3">{String(row[col.key] ?? '')}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
