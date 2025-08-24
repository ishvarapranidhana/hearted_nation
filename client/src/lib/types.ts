export interface Session {
  id: string;
  answers: string[];
  themes: string[];
  mood: string;
  entities: string[];
  backgroundHue: string;
  lanesViewed: { A: boolean; B: boolean; C: boolean };
  chatUnlocked: boolean;
  createdAt: Date;
}

export interface ContentItem {
  id: string;
  sessionId: string;
  lane: string;
  type: string;
  content: any;
  createdAt: Date;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export interface SphereOfContent {
  user: { answers: string[] };
  intent: { themes: string[]; mood: string; entities: string[] };
  lanes: {
    A: { type: "nightcafe"; images: { url: string; prompt: string; attribution: string }[] };
    B: { type: "public_feed"; images: { url: string; tags: string[]; attribution: string }[] };
    C: { type: "news"; cards: { title: string; summary: string; facts: string[]; source: string; time: string }[] };
  };
}
