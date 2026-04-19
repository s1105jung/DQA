from rest_framework import serializers
from .models import ConversationHistory


class ChatRequestSerializer(serializers.Serializer):
    message = serializers.CharField(required=True)
    session_id = serializers.CharField(required=False, allow_blank=True)


class ChatResponseSerializer(serializers.Serializer):
    text = serializers.CharField()
    spec = serializers.JSONField(allow_null=True)
    session_id = serializers.CharField()


class ConversationHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ConversationHistory
        fields = ['session_id', 'role', 'content', 'spec', 'created_at']
