import { type Session, type InsertSession, type ContentItem, type InsertContentItem, type ChatMessage, type InsertChatMessage, type Settings, type InsertSettings } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Session management
  createSession(session: InsertSession): Promise<Session>;
  getSession(id: string): Promise<Session | undefined>;
  updateSession(id: string, updates: Partial<InsertSession>): Promise<Session | undefined>;
  
  // Content management
  createContentItem(contentItem: InsertContentItem): Promise<ContentItem>;
  getContentItemsBySession(sessionId: string): Promise<ContentItem[]>;
  getContentItemsBySessionAndLane(sessionId: string, lane: string): Promise<ContentItem[]>;
  
  // Chat management
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessagesBySession(sessionId: string): Promise<ChatMessage[]>;
  
  // Settings management
  getSetting(key: string): Promise<Settings | undefined>;
  setSetting(key: string, value: string): Promise<Settings>;
  getAllSettings(): Promise<Settings[]>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, Session>;
  private contentItems: Map<string, ContentItem>;
  private chatMessages: Map<string, ChatMessage>;
  private settings: Map<string, Settings>;

  constructor() {
    this.sessions = new Map();
    this.contentItems = new Map();
    this.chatMessages = new Map();
    this.settings = new Map();
    
    // Initialize default settings
    this.initializeDefaultSettings();
  }

  private async initializeDefaultSettings() {
    // Set default OpenAI API endpoint
    await this.setSetting("openai_api_endpoint", "https://u2ccqj6trs7b.share.zrok.io");
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const session: Session = { 
      id, 
      answers: insertSession.answers as string[],
      themes: insertSession.themes as string[],
      mood: insertSession.mood || "",
      entities: insertSession.entities as string[],
      backgroundHue: insertSession.backgroundHue || "220",
      lanesViewed: insertSession.lanesViewed || { A: false, B: false, C: false },
      chatUnlocked: insertSession.chatUnlocked || false,
      createdAt: new Date()
    };
    this.sessions.set(id, session);
    return session;
  }

  async getSession(id: string): Promise<Session | undefined> {
    return this.sessions.get(id);
  }

  async updateSession(id: string, updates: Partial<InsertSession>): Promise<Session | undefined> {
    const existing = this.sessions.get(id);
    if (!existing) return undefined;
    
    const updated: Session = { 
      ...existing, 
      ...(updates.answers && { answers: updates.answers as string[] }),
      ...(updates.themes && { themes: updates.themes as string[] }),
      ...(updates.mood && { mood: updates.mood }),
      ...(updates.entities && { entities: updates.entities as string[] }),
      ...(updates.backgroundHue && { backgroundHue: updates.backgroundHue }),
      ...(updates.lanesViewed && { lanesViewed: updates.lanesViewed }),
      ...(updates.chatUnlocked !== undefined && { chatUnlocked: updates.chatUnlocked })
    };
    this.sessions.set(id, updated);
    return updated;
  }

  async createContentItem(insertContentItem: InsertContentItem): Promise<ContentItem> {
    const id = randomUUID();
    const contentItem: ContentItem = { 
      ...insertContentItem, 
      id, 
      createdAt: new Date()
    };
    this.contentItems.set(id, contentItem);
    return contentItem;
  }

  async getContentItemsBySession(sessionId: string): Promise<ContentItem[]> {
    return Array.from(this.contentItems.values()).filter(
      item => item.sessionId === sessionId
    );
  }

  async getContentItemsBySessionAndLane(sessionId: string, lane: string): Promise<ContentItem[]> {
    return Array.from(this.contentItems.values()).filter(
      item => item.sessionId === sessionId && item.lane === lane
    );
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = { 
      ...insertMessage, 
      id, 
      timestamp: new Date()
    };
    this.chatMessages.set(id, message);
    return message;
  }

  async getChatMessagesBySession(sessionId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(message => message.sessionId === sessionId)
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }

  async getSetting(key: string): Promise<Settings | undefined> {
    return this.settings.get(key);
  }

  async setSetting(key: string, value: string): Promise<Settings> {
    const id = randomUUID();
    const setting: Settings = {
      id,
      key,
      value,
      updatedAt: new Date()
    };
    this.settings.set(key, setting);
    return setting;
  }

  async getAllSettings(): Promise<Settings[]> {
    return Array.from(this.settings.values());
  }
}

export const storage = new MemStorage();
