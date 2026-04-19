export interface ChatResponse {
  text: string;
  spec: any | null;
  session_id: string;
}

export const chatApi = {
  sendMessage: async (message: string, sessionId?: string): Promise<ChatResponse> => {
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const currentSessionId = sessionId || crypto.randomUUID();
    const lowerMsg = message.toLowerCase();

    if (lowerMsg.includes('error')) {
      return {
        text: "I've analyzed the logs. There is a visible spike in error rates over the last 24 hours, primarily originating from the authentication service.",
        session_id: currentSessionId,
        spec: {
          root: "root_card",
          elements: {
            root_card: { type: "Card", props: { title: "Error Trends (24h)" }, children: ["error_chart"] },
            error_chart: {
              type: "LineChart",
              props: {
                title: "HTTP 5xx Errors",
                data: [
                  { time: "00:00", count: 12 }, { time: "04:00", count: 15 },
                  { time: "08:00", count: 45 }, { time: "12:00", count: 110 },
                  { time: "16:00", count: 80 }, { time: "20:00", count: 30 },
                ],
                xKey: "time",
                yKeys: ["count"],
              },
              children: [],
            },
          },
        },
      };
    }

    if (lowerMsg.includes('service') || lowerMsg.includes('health')) {
      return {
        text: "Current service health overview: Most services are operational, but the 'Payment-Gateway' is reporting degraded latency.",
        session_id: currentSessionId,
        spec: {
          root: "root_card",
          elements: {
            root_card: { type: "Card", props: { title: "Service Health Status" }, children: ["health_chart"] },
            health_chart: {
              type: "BarChart",
              props: {
                title: "Health Score (%)",
                data: [
                  { service: "Auth", score: 98 }, { service: "API-GW", score: 95 },
                  { service: "Payment", score: 62 }, { service: "User-DB", score: 91 },
                ],
                xKey: "service",
                yKeys: ["score"],
              },
              children: [],
            },
          },
        },
      };
    }

    if (lowerMsg.includes('distribution') || lowerMsg.includes('ratio')) {
      return {
        text: "The distribution of logs by severity shows that INFO logs dominate, but WARN logs have increased by 15% since the last deployment.",
        session_id: currentSessionId,
        spec: {
          root: "root_card",
          elements: {
            root_card: { type: "Card", props: { title: "Log Severity Distribution" }, children: ["dist_chart"] },
            dist_chart: {
              type: "PieChart",
              props: {
                title: "Log Levels",
                data: [
                  { level: "INFO", value: 70 }, { level: "WARN", value: 20 }, { level: "ERROR", value: 10 },
                ],
                valueKey: "value",
                nameKey: "level",
              },
              children: [],
            },
          },
        },
      };
    }

    return {
      text: "I'm not sure how to visualize that, but I can tell you that the system is currently stable. Try asking about 'error trends', 'service health', or 'log distribution'.",
      spec: null,
      session_id: currentSessionId,
    };
  },
};
