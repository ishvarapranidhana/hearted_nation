import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateSphereOfContent, generateLaneContent, generateChatResponse } from "./services/openai";
import { fetchNightCafeContent, fetchPublicImages, fetchNewsContent, generateBackgroundHue } from "./services/content";
import { insertSessionSchema, insertChatMessageSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Create new session with user answers
  app.post("/api/sessions", async (req, res) => {
    try {
      const { answers } = req.body;
      
      if (!answers || !Array.isArray(answers) || answers.length !== 3) {
        return res.status(400).json({ error: "Three answers are required" });
      }

      // Generate sphere of content using OpenAI
      const sphere = await generateSphereOfContent(answers);
      const backgroundHue = generateBackgroundHue(answers.join(" "));

      // Create session
      const sessionData = insertSessionSchema.parse({
        answers,
        themes: sphere.intent.themes,
        mood: sphere.intent.mood,
        entities: sphere.intent.entities,
        backgroundHue,
        lanesViewed: { A: false, B: false, C: false },
        chatUnlocked: false
      });

      const session = await storage.createSession(sessionData);

      // Generate initial content for each lane
      const [nightcafeContent, publicContent, newsContent] = await Promise.all([
        fetchNightCafeContent(sphere.lanes.A.images.map(img => img.prompt)),
        fetchPublicImages(sphere.intent.entities),
        fetchNewsContent(sphere.intent.themes)
      ]);

      // Store content items
      await Promise.all([
        storage.createContentItem({
          sessionId: session.id,
          lane: "A",
          type: "nightcafe",
          content: nightcafeContent
        }),
        storage.createContentItem({
          sessionId: session.id,
          lane: "B", 
          type: "public_feed",
          content: publicContent
        }),
        storage.createContentItem({
          sessionId: session.id,
          lane: "C",
          type: "news", 
          content: newsContent
        })
      ]);

      res.json({ session, sphere });
    } catch (error) {
      console.error("Error creating session:", error);
      res.status(500).json({ error: "Failed to create session" });
    }
  });

  // Get session data
  app.get("/api/sessions/:id", async (req, res) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      const contentItems = await storage.getContentItemsBySession(session.id);
      const chatMessages = await storage.getChatMessagesBySession(session.id);

      res.json({ session, contentItems, chatMessages });
    } catch (error) {
      console.error("Error fetching session:", error);
      res.status(500).json({ error: "Failed to fetch session" });
    }
  });

  // Update lane viewing status
  app.patch("/api/sessions/:id/lanes/:lane/viewed", async (req, res) => {
    try {
      const { id, lane } = req.params;
      const session = await storage.getSession(id);
      
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      const updatedLanesViewed = { ...session.lanesViewed, [lane]: true };
      const allViewed = Object.values(updatedLanesViewed).every(viewed => viewed);

      const updated = await storage.updateSession(id, {
        lanesViewed: updatedLanesViewed,
        chatUnlocked: allViewed
      });

      res.json(updated);
    } catch (error) {
      console.error("Error updating lane status:", error);
      res.status(500).json({ error: "Failed to update lane status" });
    }
  });

  // Update lane content based on user steering
  app.post("/api/sessions/:id/lanes/:lane/steer", async (req, res) => {
    try {
      const { id, lane } = req.params;
      const { input } = req.body;

      const session = await storage.getSession(id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      // Generate new content based on user input
      const context = {
        themes: session.themes,
        mood: session.mood,
        entities: session.entities
      };

      const newContent = await generateLaneContent(lane as "A" | "B" | "C", input, context);
      
      let processedContent;
      switch (lane) {
        case "A":
          processedContent = await fetchNightCafeContent([newContent.prompt || input]);
          break;
        case "B":
          processedContent = await fetchPublicImages([input]);
          break;
        case "C":
          processedContent = await fetchNewsContent([input]);
          break;
        default:
          return res.status(400).json({ error: "Invalid lane" });
      }

      // Store updated content
      await storage.createContentItem({
        sessionId: id,
        lane,
        type: lane === "A" ? "nightcafe" : lane === "B" ? "public_feed" : "news",
        content: processedContent
      });

      res.json({ content: processedContent });
    } catch (error) {
      console.error("Error steering lane content:", error);
      res.status(500).json({ error: "Failed to steer content" });
    }
  });

  // Chat with emotional assistant
  app.post("/api/sessions/:id/chat", async (req, res) => {
    try {
      const { id } = req.params;
      const { message } = req.body;

      const session = await storage.getSession(id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }

      if (!session.chatUnlocked) {
        return res.status(403).json({ error: "Chat not unlocked yet" });
      }

      // Save user message
      await storage.createChatMessage(insertChatMessageSchema.parse({
        sessionId: id,
        role: "user",
        content: message
      }));

      // Get conversation history
      const chatHistory = await storage.getChatMessagesBySession(id);
      const conversationHistory = chatHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      }));

      // Generate AI response
      const sphereContext = {
        user: { answers: session.answers },
        intent: {
          themes: session.themes,
          mood: session.mood,
          entities: session.entities
        },
        lanes: { A: { type: "nightcafe" as const, images: [] }, B: { type: "public_feed" as const, images: [] }, C: { type: "news" as const, cards: [] } }
      };

      const aiResponse = await generateChatResponse(message, conversationHistory, sphereContext);

      // Save AI response
      const assistantMessage = await storage.createChatMessage(insertChatMessageSchema.parse({
        sessionId: id,
        role: "assistant", 
        content: aiResponse
      }));

      res.json({ message: assistantMessage });
    } catch (error) {
      console.error("Error in chat:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  // Admin Settings Routes
  app.get("/api/admin/settings", async (req, res) => {
    try {
      const settings = await storage.getAllSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.post("/api/admin/settings/:key", async (req, res) => {
    try {
      const { key } = req.params;
      const { value } = req.body;

      if (!value || typeof value !== "string") {
        return res.status(400).json({ error: "Value is required and must be a string" });
      }

      const setting = await storage.setSetting(key, value);
      res.json(setting);
    } catch (error) {
      console.error("Error updating setting:", error);
      res.status(500).json({ error: "Failed to update setting" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
