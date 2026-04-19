import json
import requests as http_requests
from django.conf import settings
from .config import SYSTEM_PROMPT, AVAILABLE_ENDPOINTS, DATA_SCHEMA


class LLMService:
    def __init__(self):
        self.api_key = getattr(settings, 'LLM_API_KEY', '')
        self.base_url = getattr(settings, 'LLM_BASE_URL', 'https://generativelanguage.googleapis.com/v1beta/openai')
        self.model = getattr(settings, 'LLM_MODEL', 'gemini-2.5-flash')

    def chat_completion(self, messages, tools=None, tool_choice='auto'):
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.model,
            "messages": messages,
            "temperature": 0.1,
        }
        if tools:
            payload["tools"] = tools
            payload["tool_choice"] = tool_choice

        response = http_requests.post(
            f"{self.base_url}/chat/completions",
            headers=headers,
            json=payload,
        )
        response.raise_for_status()
        return response.json()['choices'][0]['message']

    def _execute_tool(self, tool_call):
        func_name = tool_call['function']['name']
        args = json.loads(tool_call['function']['arguments'])

        # TODO: Replace with actual internal API calls
        # e.g. response = http_requests.get(f"http://localhost:8000/api/v1/dashboard/{func_name}/", params=args)
        mock_data = {
            "get_error_trends": [
                {"time": "2026-04-14", "error_count": 12},
                {"time": "2026-04-15", "error_count": 8},
                {"time": "2026-04-16", "error_count": 23},
                {"time": "2026-04-17", "error_count": 15},
                {"time": "2026-04-18", "error_count": 5},
                {"time": "2026-04-19", "error_count": 18},
                {"time": "2026-04-20", "error_count": 9},
            ],
            "get_service_health": {
                "services": [
                    {"name": "auth", "status": "Healthy", "cpu": 25, "mem": 40, "error_rate": 0.5},
                    {"name": "api", "status": "Healthy", "cpu": 45, "mem": 60, "error_rate": 1.2},
                    {"name": "db", "status": "Warning", "cpu": 80, "mem": 75, "error_rate": 3.1},
                ]
            },
        }
        return mock_data.get(func_name, {"error": "Endpoint not implemented"})

    def process_query(self, user_message, history_messages):
        system_content = SYSTEM_PROMPT.format(data_schema=json.dumps(DATA_SCHEMA, indent=2))
        messages = (
            [{"role": "system", "content": system_content}]
            + history_messages
            + [{"role": "user", "content": user_message}]
        )

        # Phase 1: Data Acquisition
        response_message = self.chat_completion(messages, tools=AVAILABLE_ENDPOINTS)

        if response_message.get('tool_calls'):
            tool_calls = response_message['tool_calls']
            messages.append(response_message)

            for tool_call in tool_calls:
                result = self._execute_tool(tool_call)
                messages.append({
                    "role": "tool",
                    "tool_call_id": tool_call['id'],
                    "name": tool_call['function']['name'],
                    "content": json.dumps(result),
                })

            # Phase 2: UI Generation
            final_response = self.chat_completion(messages)
            content = final_response.get('content', '')
        else:
            content = response_message.get('content', '')

        # Extract JSON spec from markdown code block
        spec = None
        if "```json" in content:
            try:
                spec_str = content.split("```json")[1].split("```")[0].strip()
                spec = json.loads(spec_str)
                content = content.split("```json")[0].strip()
            except (IndexError, json.JSONDecodeError):
                pass

        return content, spec
