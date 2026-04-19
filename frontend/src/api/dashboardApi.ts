const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const dashboardApi = {
  async fetchKPIs() {
    await delay(300);
    return [
      { title: 'Total Requests', value: '1.2M', change: 12, changeLabel: 'vs last week' },
      { title: 'Error Rate', value: '0.42%', change: -5, changeLabel: 'vs last week' },
      { title: 'Avg Response Time', value: '124ms', change: 2, changeLabel: 'vs last hour' },
      { title: 'Active Services', value: '24', change: 0, changeLabel: 'no change' },
    ];
  },

  async fetchRequestTrends(days: number = 7) {
    await delay(300);
    const base = [152000, 148000, 165000, 171000, 155000, 143000, 160000];
    const errors = [620, 580, 890, 710, 550, 480, 640];
    return base.slice(0, days).map((v, i) => ({
      day: `04/${14 + i}`,
      requests: v,
      errors: errors[i],
    }));
  },

  async fetchErrorsByService() {
    await delay(300);
    return [
      { service: 'Auth', '4xx': 180, '5xx': 45 },
      { service: 'Payment', '4xx': 320, '5xx': 120 },
      { service: 'User', '4xx': 60, '5xx': 15 },
      { service: 'Order', '4xx': 140, '5xx': 55 },
      { service: 'Notification', '4xx': 40, '5xx': 10 },
    ];
  },

  async fetchTrafficVolume() {
    await delay(300);
    return Array.from({ length: 24 }, (_, i) => ({
      hour: `${String(i).padStart(2, '0')}:00`,
      inbound: Math.floor(4000 + 6000 * Math.sin((i - 6) * Math.PI / 12) ** 2),
      outbound: Math.floor(3200 + 4800 * Math.sin((i - 6) * Math.PI / 12) ** 2),
    }));
  },

  async fetchLogLevelDistribution() {
    await delay(300);
    return [
      { level: 'INFO', count: 7500 },
      { level: 'WARN', count: 1500 },
      { level: 'ERROR', count: 700 },
      { level: 'FATAL', count: 30 },
    ];
  },

  async fetchRecentErrors() {
    await delay(300);
    return [
      { timestamp: '2026-04-20 14:20:01', service: 'Payment', level: 'FATAL', message: 'Connection timeout to bank provider' },
      { timestamp: '2026-04-20 14:18:45', service: 'Auth', level: 'ERROR', message: 'JWT signature verification failed' },
      { timestamp: '2026-04-20 14:15:12', service: 'Order', level: 'ERROR', message: 'Slow query detected on orders table (>5s)' },
      { timestamp: '2026-04-20 14:10:05', service: 'User', level: 'ERROR', message: 'NullPointerException in getUserDetails()' },
      { timestamp: '2026-04-20 14:05:30', service: 'Notification', level: 'WARN', message: 'Email delivery retried 3 times' },
    ];
  },
};
