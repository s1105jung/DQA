import axios from 'axios';

export interface ChatResponse {
  text: string;
  spec: any | null;
  session_id: string;
}

export const chatApi = {
  sendMessage: async (message: string, sessionId?: string): Promise<ChatResponse> => {
    const { data } = await axios.post<ChatResponse>('/api/v1/dashboard/chat/', {
      message,
      session_id: sessionId,
    });
    return data;
  },
};
