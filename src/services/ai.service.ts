import api from "./api";
import { ApiResponse, ChatSession } from "@/types";

export const aiService = {
  categorize: (description: string) =>
    api.post<ApiResponse<{ category: string }>>("/ai/categorize", { description }),

  chat: (message: string, sessionId?: string) =>
    api.post<ApiResponse<{ sessionId: string; message: string }>>("/ai/chat", {
      message,
      sessionId,
    }),

  getChatSessions: () =>
    api.get<ApiResponse<{ sessions: ChatSession[] }>>("/ai/chat/sessions"),

  getChatMessages: (sessionId: string) =>
    api.get<ApiResponse<{ session: ChatSession }>>(`/ai/chat/sessions/${sessionId}`),
};
