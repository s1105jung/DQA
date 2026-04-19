import { useEffect, useState } from 'react';
import {
  StatCard, LineChart, BarChart, AreaChart, PieChart, DataTable
} from '@/catalog/chartComponents';
import { dashboardApi } from '@/api/dashboardApi';

const bp = { emit: () => {}, on: () => ({ shouldPreventDefault: false, bound: false }) } as const;

function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<{
    kpis: Awaited<ReturnType<typeof dashboardApi.fetchKPIs>>;
    trends: Awaited<ReturnType<typeof dashboardApi.fetchRequestTrends>>;
    errorsByService: Awaited<ReturnType<typeof dashboardApi.fetchErrorsByService>>;
    traffic: Awaited<ReturnType<typeof dashboardApi.fetchTrafficVolume>>;
    logsDist: Awaited<ReturnType<typeof dashboardApi.fetchLogLevelDistribution>>;
    recentErrors: Awaited<ReturnType<typeof dashboardApi.fetchRecentErrors>>;
  } | null>(null);

  useEffect(() => {
    Promise.all([
      dashboardApi.fetchKPIs(),
      dashboardApi.fetchRequestTrends(7),
      dashboardApi.fetchErrorsByService(),
      dashboardApi.fetchTrafficVolume(),
      dashboardApi.fetchLogLevelDistribution(),
      dashboardApi.fetchRecentErrors(),
    ]).then(([kpis, trends, errorsByService, traffic, logsDist, recentErrors]) => {
      setData({ kpis, trends, errorsByService, traffic, logsDist, recentErrors });
      setLoading(false);
    });
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-xl font-semibold text-slate-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-1">Data Quality Analytics</h2>
        <p className="text-slate-400 text-sm">Real-time system health and log monitoring</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.kpis.map((kpi, idx) => (
          <StatCard key={idx} props={kpi} {...bp} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LineChart
          props={{ title: "Request Trends (7 Days)", data: data.trends, xKey: "day", yKeys: ["requests", "errors"] }}
          {...bp}
        />
        <BarChart
          props={{ title: "Errors by Service", data: data.errorsByService, xKey: "service", yKeys: ["4xx", "5xx"], stacked: true }}
          {...bp}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AreaChart
          props={{ title: "24h Traffic Volume", data: data.traffic, xKey: "hour", yKeys: ["inbound", "outbound"] }}
          {...bp}
        />
        <PieChart
          props={{ title: "Log Level Distribution", data: data.logsDist, nameKey: "level", valueKey: "count" }}
          {...bp}
        />
      </div>

      <DataTable
        props={{
          title: "Recent Error Logs",
          data: data.recentErrors,
          columns: [
            { key: 'timestamp', label: 'Timestamp' },
            { key: 'service', label: 'Service' },
            { key: 'level', label: 'Level' },
            { key: 'message', label: 'Message' },
          ],
        }}
        {...bp}
      />
    </div>
  );
}

export default DashboardPage;
