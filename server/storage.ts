import { type Session, type InsertSession, type ContentItem, type InsertContentItem, type ChatMessage, type InsertChatMessage } from "@shared/schema";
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
}

export class MemStorage implements IStorage {
  private sessions: Map<string, Session>;
  private contentItems: Map<string, ContentItem>;
  private chatMessages: Map<string, ChatMessage>;

  constructor() {
    this.sessions = new Map();
    this.contentItems = new Map();
    this.chatMessages = new Map();
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const session: Session = { 
      ...insertSession, 
      id, 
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
    
    const updated: Session = { ...existing, ...updates };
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
}

export const storage = new MemStorage();
