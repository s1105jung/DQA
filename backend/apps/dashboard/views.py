import math
import uuid
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(['GET'])
@permission_classes([AllowAny])
def kpis(request):
    data = [
        {'title': 'Total Requests', 'value': '1.2M', 'change': 12, 'changeLabel': 'vs last week'},
        {'title': 'Error Rate', 'value': '0.42%', 'change': -5, 'changeLabel': 'vs last week'},
        {'title': 'Avg Response Time', 'value': '124ms', 'change': 2, 'changeLabel': 'vs last hour'},
        {'title': 'Active Services', 'value': '24', 'change': 0, 'changeLabel': 'no change'},
    ]
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def request_trends(request):
    try:
        days = int(request.query_params.get('days', 7))
    except ValueError:
        days = 7

    days = min(days, 7)
    base = [152000, 148000, 165000, 171000, 155000, 143000, 160000]
    errors = [620, 580, 890, 710, 550, 480, 640]

    data = [
        {'day': f'04/{14 + i}', 'requests': base[i], 'errors': errors[i]}
        for i in range(days)
    ]
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def errors_by_service(request):
    data = [
        {'service': 'Auth', '4xx': 180, '5xx': 45},
        {'service': 'Payment', '4xx': 320, '5xx': 120},
        {'service': 'User', '4xx': 60, '5xx': 15},
        {'service': 'Order', '4xx': 140, '5xx': 55},
        {'service': 'Notification', '4xx': 40, '5xx': 10},
    ]
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def traffic_volume(request):
    data = [
        {
            'hour': f'{str(i).zfill(2)}:00',
            'inbound': int(4000 + 6000 * math.sin((i - 6) * math.pi / 12) ** 2),
            'outbound': int(3200 + 4800 * math.sin((i - 6) * math.pi / 12) ** 2),
        }
        for i in range(24)
    ]
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def log_distribution(request):
    data = [
        {'level': 'INFO', 'count': 7500},
        {'level': 'WARN', 'count': 1500},
        {'level': 'ERROR', 'count': 700},
        {'level': 'FATAL', 'count': 30},
    ]
    return Response(data)


@api_view(['GET'])
@permission_classes([AllowAny])
def recent_errors(request):
    data = [
        {'timestamp': '2026-04-20 14:20:01', 'service': 'Payment', 'level': 'FATAL', 'message': 'Connection timeout to bank provider'},
        {'timestamp': '2026-04-20 14:18:45', 'service': 'Auth', 'level': 'ERROR', 'message': 'JWT signature verification failed'},
        {'timestamp': '2026-04-20 14:15:12', 'service': 'Order', 'level': 'ERROR', 'message': 'Slow query detected on orders table (>5s)'},
        {'timestamp': '2026-04-20 14:10:05', 'service': 'User', 'level': 'ERROR', 'message': 'NullPointerException in getUserDetails()'},
        {'timestamp': '2026-04-20 14:05:30', 'service': 'Notification', 'level': 'WARN', 'message': 'Email delivery retried 3 times'},
    ]
    return Response(data)


@api_view(['POST'])
@permission_classes([AllowAny])
def mock_chat(request):
    message = request.data.get('message', '')
    session_id = request.data.get('session_id') or str(uuid.uuid4())
    lower_msg = message.lower()

    text = ''
    spec = None

    if 'error' in lower_msg:
        text = "I've analyzed the logs. There is a visible spike in error rates over the last 24 hours, primarily originating from the authentication service."
        spec = {
            'root': 'root_card',
            'elements': {
                'root_card': {'type': 'Card', 'props': {'title': 'Error Trends (24h)'}, 'children': ['error_chart']},
                'error_chart': {
                    'type': 'LineChart',
                    'props': {
                        'title': 'HTTP 5xx Errors',
                        'data': [
                            {'time': '00:00', 'count': 12}, {'time': '04:00', 'count': 15},
                            {'time': '08:00', 'count': 45}, {'time': '12:00', 'count': 110},
                            {'time': '16:00', 'count': 80}, {'time': '20:00', 'count': 30},
                        ],
                        'xKey': 'time',
                        'yKeys': ['count'],
                    },
                    'children': [],
                },
            },
        }
    elif 'service' in lower_msg or 'health' in lower_msg:
        text = "Current service health overview: Most services are operational, but the 'Payment-Gateway' is reporting degraded latency."
        spec = {
            'root': 'root_card',
            'elements': {
                'root_card': {'type': 'Card', 'props': {'title': 'Service Health Status'}, 'children': ['health_chart']},
                'health_chart': {
                    'type': 'BarChart',
                    'props': {
                        'title': 'Health Score (%)',
                        'data': [
                            {'service': 'Auth', 'score': 98},
                            {'service': 'API-GW', 'score': 95},
                            {'service': 'Payment', 'score': 62},
                            {'service': 'User-DB', 'score': 91},
                        ],
                        'xKey': 'service',
                        'yKeys': ['score'],
                    },
                    'children': [],
                },
            },
        }
    elif 'distribution' in lower_msg or 'ratio' in lower_msg:
        text = "The distribution of logs by severity shows that INFO logs dominate, but WARN logs have increased by 15% since the last deployment."
        spec = {
            'root': 'root_card',
            'elements': {
                'root_card': {'type': 'Card', 'props': {'title': 'Log Severity Distribution'}, 'children': ['dist_chart']},
                'dist_chart': {
                    'type': 'PieChart',
                    'props': {
                        'title': 'Log Levels',
                        'data': [
                            {'level': 'INFO', 'value': 70},
                            {'level': 'WARN', 'value': 20},
                            {'level': 'ERROR', 'value': 10},
                        ],
                        'valueKey': 'value',
                        'nameKey': 'level',
                    },
                    'children': [],
                },
            },
        }
    else:
        text = "I'm not sure how to visualize that, but I can tell you that the system is currently stable. Try asking about 'error trends', 'service health', or 'log distribution'."

    return Response({
        'text': text,
        'spec': spec,
        'session_id': session_id,
    })
