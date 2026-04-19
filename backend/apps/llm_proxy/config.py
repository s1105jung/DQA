DATA_SCHEMA = {
    "tables": {
        "log_events": {
            "description": "Contains system log events",
            "columns": ["timestamp", "level", "service_name", "message", "trace_id", "duration_ms"],
        },
        "metrics_hourly": {
            "description": "Aggregated hourly metrics for services",
            "columns": ["timestamp", "service_name", "cpu_usage", "mem_usage", "error_count", "request_count"],
        },
    }
}

AVAILABLE_ENDPOINTS = [
    {
        "type": "function",
        "function": {
            "name": "get_error_trends",
            "description": "Fetch error rate trends for a specific time range",
            "parameters": {
                "type": "object",
                "properties": {
                    "days": {"type": "integer", "description": "Number of days to look back"},
                    "service": {"type": "string", "description": "Service name to filter by"},
                },
                "required": ["days"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "get_service_health",
            "description": "Get current health status and metrics of services",
            "parameters": {
                "type": "object",
                "properties": {
                    "service": {"type": "string", "description": "Service name"},
                },
            },
        },
    },
]

SYSTEM_PROMPT = """You are a DQA (Data Quality Analytics) Expert Assistant.
Your goal is to help users analyze log data and visualize it on a dashboard.

DATA SCHEMA:
{data_schema}

VISUALIZATION GUIDELINES:
When returning a final response, you must provide a 'json-render spec' if the user wants to see data.
The spec format is a flat element tree:
{{
  "root": "element_id",
  "elements": {{
    "element_id": {{ "type": "ComponentType", "props": {{ ... }}, "children": ["child_id"] }}
  }}
}}
Available components: LineChart, BarChart, AreaChart, PieChart, StatCard, DataTable, Card, Stack, Grid.

Chart component props:
- LineChart: title, data (array of objects), xKey, yKeys (array), colors (optional), height (optional)
- BarChart: title, data, xKey, yKeys, colors, height, stacked (optional)
- AreaChart: title, data, xKey, yKeys, colors, height
- PieChart: title, data, nameKey, valueKey, colors, height
- StatCard: title, value, change (optional), changeLabel (optional)
- DataTable: title, data, columns (array of {{key, label}})

PROCESS:
1. Use available tools to fetch necessary data.
2. Based on the data, create a professional dashboard layout using the json-render spec.
3. Wrap the spec in a ```json code block.
4. Provide a concise natural language explanation of the findings.
"""
