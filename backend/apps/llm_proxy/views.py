import uuid
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import permissions
from .models import ConversationHistory
from .serializers import ChatRequestSerializer, ChatResponseSerializer, ConversationHistorySerializer
from .services import LLMService


class ChatView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user_msg = serializer.validated_data['message']
        session_id = serializer.validated_data.get('session_id') or str(uuid.uuid4())

        history_objs = ConversationHistory.objects.filter(
            user=request.user, session_id=session_id
        ).order_by('created_at')

        history_messages = [
            {"role": h.role, "content": h.content} for h in history_objs
        ]

        llm_service = LLMService()
        ai_text, ai_spec = llm_service.process_query(user_msg, history_messages)

        ConversationHistory.objects.create(
            user=request.user, session_id=session_id, role='user', content=user_msg
        )
        ConversationHistory.objects.create(
            user=request.user, session_id=session_id, role='assistant', content=ai_text, spec=ai_spec
        )

        return Response(ChatResponseSerializer({
            "text": ai_text,
            "spec": ai_spec,
            "session_id": session_id,
        }).data)


class ConversationHistoryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        session_id = request.query_params.get('session_id')
        qs = ConversationHistory.objects.filter(user=request.user)
        if session_id:
            qs = qs.filter(session_id=session_id)
        serializer = ConversationHistorySerializer(qs, many=True)
        return Response(serializer.data)
