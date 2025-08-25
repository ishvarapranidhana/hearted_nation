import { sql } from "drizzle-orm";
import { pgTable, text, varchar, json, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  answers: json("answers").$type<string[]>().notNull(),
  themes: json("themes").$type<string[]>().notNull(),
  mood: text("mood").notNull(),
  entities: json("entities").$type<string[]>().notNull(),
  backgroundHue: text("background_hue").notNull().default("220"),
  lanesViewed: json("lanes_viewed").$type<{A: boolean, B: boolean, C: boolean}>().notNull().default({A: false, B: false, C: false}),
  chatUnlocked: boolean("chat_unlocked").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const contentItems = pgTable("content_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => sessions.id).notNull(),
  lane: text("lane").notNull(), // A, B, or C
  type: text("type").notNull(), // nightcafe, public_feed, news
  content: json("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => sessions.id).notNull(),
  role: text("role").notNull(), // user or assistant
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
  createdAt: true,
});

export const insertContentItemSchema = createInsertSchema(contentItems).omit({
  id: true,
  createdAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  timestamp: true,
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = z.infer<typeof insertSessionSchema>;
export type ContentItem = typeof contentItems.$inferSelect;
export type InsertContentItem = z.infer<typeof insertContentItemSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

// Sphere of Content Schema
export const SphereOfContentSchema = z.object({
  user: z.object({
    answers: z.array(z.string()),
  }),
  intent: z.object({
    themes: z.array(z.string()),
    mood: z.string(),
    entities: z.array(z.string()),
  }),
  lanes: z.object({
    A: z.object({
      type: z.literal("nightcafe"),
      images: z.array(z.object({
        url: z.string(),
        prompt: z.string(),
        attribution: z.string(),
      })),
    }),
    B: z.object({
      type: z.literal("public_feed"),
      images: z.array(z.object({
        url: z.string(),
        tags: z.array(z.string()),
        attribution: z.string(),
      })),
    }),
    C: z.object({
      type: z.literal("news"),
      cards: z.array(z.object({
        title: z.string(),
        summary: z.string(),
        facts: z.array(z.string()),
        source: z.string(),
        time: z.string(),
      })),
    }),
  }),
});

export type SphereOfContent = z.infer<typeof SphereOfContentSchema>;

// Settings table for admin configuration
export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
  updatedAt: true,
});

export type Settings = typeof settings.$inferSelect;
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
