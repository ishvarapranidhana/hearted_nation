import { apiRequest } from "./queryClient";

export async function createSession(answers: string[]) {
  const response = await apiRequest("POST", "/api/sessions", { answers });
  return response.json();
}

export async function getSession(sessionId: string) {
  const response = await apiRequest("GET", `/api/sessions/${sessionId}`);
  return response.json();
}

export async function markLaneViewed(sessionId: string, lane: string) {
  const response = await apiRequest("PATCH", `/api/sessions/${sessionId}/lanes/${lane}/viewed`);
  return response.json();
}

export async function steerLaneContent(sessionId: string, lane: string, input: string) {
  const response = await apiRequest("POST", `/api/sessions/${sessionId}/lanes/${lane}/steer`, { input });
  return response.json();
}

export async function sendChatMessage(sessionId: string, message: string) {
  const response = await apiRequest("POST", `/api/sessions/${sessionId}/chat`, { message });
  return response.json();
}
