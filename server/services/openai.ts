import OpenAI from "openai";
import { SphereOfContent } from "@shared/schema";
import { storage } from "../storage";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
// Custom API client for the zrok endpoint
async function makeCustomAPICall(messages: any[], model: string = "llama3"): Promise<any> {
  const endpointSetting = await storage.getSetting("openai_api_endpoint");
  const baseURL = endpointSetting?.value || "https://u2ccqj6trs7b.share.zrok.io";
  
  const response = await fetch(`${baseURL}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      stream: false
    })
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Extract JSON from model response that might contain extra text
function extractJSON(text: string): any {
  try {
    // First try parsing as-is
    return JSON.parse(text);
  } catch {
    // Try to find JSON within the text
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch {
        // JSON extraction failed
      }
    }
    
    // If no valid JSON found, throw error
    throw new Error("No valid JSON found in response");
  }
}

async function getOpenAIClient(): Promise<OpenAI> {
  const endpointSetting = await storage.getSetting("openai_api_endpoint");
  const baseURL = endpointSetting?.value || "https://u2ccqj6trs7b.share.zrok.io";
  
  return new OpenAI({ 
    apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "",
    baseURL: baseURL.endsWith('/') ? baseURL.slice(0, -1) : baseURL
  });
}

// Fallback function for when OpenAI API is unavailable
function generateFallbackSphere(answers: string[]): SphereOfContent {
  const combinedText = answers.join(" ").toLowerCase();
  
  // Simple keyword-based theme detection
  const themes = [];
  if (combinedText.includes("family") || combinedText.includes("love") || combinedText.includes("friends")) themes.push("relationships");
  if (combinedText.includes("nature") || combinedText.includes("outdoors") || combinedText.includes("peace")) themes.push("nature");
  if (combinedText.includes("creative") || combinedText.includes("art") || combinedText.includes("music")) themes.push("creativity");
  if (combinedText.includes("work") || combinedText.includes("goals") || combinedText.includes("success")) themes.push("achievement");
  if (themes.length === 0) themes.push("self-reflection", "personal growth");

  // Simple mood detection
  let mood = "contemplative";
  if (combinedText.includes("happy") || combinedText.includes("joy") || combinedText.includes("excited")) mood = "optimistic";
  if (combinedText.includes("calm") || combinedText.includes("peaceful") || combinedText.includes("serene")) mood = "tranquil";
  if (combinedText.includes("challenge") || combinedText.includes("strength") || combinedText.includes("overcome")) mood = "determined";

  // Simple entity extraction
  const entities = [];
  if (combinedText.includes("music")) entities.push("music");
  if (combinedText.includes("travel") || combinedText.includes("world")) entities.push("travel");
  if (combinedText.includes("books") || combinedText.includes("reading")) entities.push("literature");
  if (combinedText.includes("food") || combinedText.includes("cooking")) entities.push("cuisine");
  if (entities.length === 0) entities.push("inspiration", "mindfulness", "growth");

  return {
    user: { answers },
    intent: { themes, mood, entities },
    lanes: {
      A: {
        type: "nightcafe",
        images: [
          { url: "placeholder", prompt: `${mood} abstract landscape reflecting ${themes[0]}`, attribution: "NightCafe" }
        ]
      },
      B: {
        type: "public_feed", 
        images: [
          { url: "placeholder", tags: entities, attribution: "Unsplash" }
        ]
      },
      C: {
        type: "news",
        cards: [
          { title: "Demo News", summary: "Personalized content based on your interests", facts: [`Related to ${themes[0]}`, `Connects with ${mood} mood`], source: "Demo Source", time: "just now" }
        ]
      }
    }
  };
}

export async function generateSphereOfContent(answers: string[]): Promise<SphereOfContent> {
  const prompt = `
    Analyze these 3 user responses and extract themes, mood, and entities to populate a content sphere.
    
    User Responses:
    1. ${answers[0] || "No response"}
    2. ${answers[1] || "No response"}  
    3. ${answers[2] || "No response"}
    
    Please respond with a JSON object in this exact format:
    {
      "user": { "answers": ["answer1", "answer2", "answer3"] },
      "intent": { 
        "themes": ["theme1", "theme2", "theme3"],
        "mood": "overall_emotional_tone",
        "entities": ["entity1", "entity2", "entity3"]
      },
      "lanes": {
        "A": { 
          "type": "nightcafe",
          "images": [
            {"url": "placeholder", "prompt": "generated_art_prompt", "attribution": "NightCafe"}
          ]
        },
        "B": { 
          "type": "public_feed",
          "images": [
            {"url": "placeholder", "tags": ["tag1", "tag2"], "attribution": "Unsplash"}
          ]
        },
        "C": { 
          "type": "news",
          "cards": [
            {"title": "news_title", "summary": "news_summary", "facts": ["fact1", "fact2"], "source": "source_name", "time": "time_ago"}
          ]
        }
      }
    }
  `;

  try {
    // Try custom API first
    const response = await makeCustomAPICall([
      { role: "user", content: `${prompt}\n\nIMPORTANT: Respond with ONLY valid JSON, no other text or explanation.` }
    ], "llama3");

    const content = response.message?.content || response.choices?.[0]?.message?.content || "{}";
    const result = extractJSON(content);
    return result as SphereOfContent;
  } catch (error) {
    console.error("Error generating sphere of content:", error);
    
    // Check if it's a quota/rate limit/permission error or JSON parsing error and use fallback
    if (error instanceof Error && (
      error.message.includes("quota") || 
      error.message.includes("rate") ||
      error.message.includes("429") ||
      error.message.includes("403") ||
      error.message.includes("PermissionDenied") ||
      error.message.includes("JSON") ||
      error.message.includes("Unexpected token")
    )) {
      console.log("Using fallback content generation due to API issues:", error.message);
      return generateFallbackSphere(answers);
    }
    
    throw new Error("Failed to generate content sphere");
  }
}

export async function generateLaneContent(
  lane: "A" | "B" | "C", 
  userInput: string, 
  context: { themes: string[]; mood: string; entities: string[] }
): Promise<any> {
  const prompts = {
    A: `Generate art prompts for NightCafe based on user input: "${userInput}" and themes: ${context.themes.join(", ")}. Focus on emotional landscapes and creative expression.`,
    B: `Generate search keywords for public image feeds based on: "${userInput}" and entities: ${context.entities.join(", ")}. Focus on real-world imagery.`,
    C: `Generate news topics and summaries based on: "${userInput}" and mood: ${context.mood}. Focus on relevant current events.`
  };

  try {
    const response = await makeCustomAPICall([
      { role: "user", content: `${prompts[lane]}\n\nIMPORTANT: Respond with ONLY valid JSON, no other text.` }
    ], "llama3");

    const content = response.message?.content || response.choices?.[0]?.message?.content || "{}";
    return extractJSON(content);
  } catch (error) {
    console.error(`Error generating lane ${lane} content:`, error);
    console.log("Using fallback content generation for lane", lane);
    
    // Fallback content for each lane
    const fallbacks = {
      A: { prompt: `${context.mood} inspired by ${userInput}` },
      B: { keywords: [userInput, ...context.entities.slice(0, 2)] },
      C: { topic: `Current events related to ${userInput}`, summary: `News content matching your interest in ${userInput}` }
    };
    
    return fallbacks[lane];
  }
}

export async function generateChatResponse(
  userMessage: string,
  conversationHistory: { role: string; content: string }[],
  sphereContext: SphereOfContent
): Promise<string> {
  const systemPrompt = `
    You are an emotional chat assistant for Hearted Nation. Your role is to help users reflect on their content lanes and synthesize insights across different streams.
    
    User's context:
    - Themes: ${sphereContext.intent.themes.join(", ")}
    - Mood: ${sphereContext.intent.mood}
    - Entities: ${sphereContext.intent.entities.join(", ")}
    
    Guidelines:
    - Respond concisely (≤120 words)
    - Focus on emotional framing and cross-lane connections
    - Suggest refinements and deeper insights
    - Be empathetic and reflective
  `;

  const messages = [
    { role: "system", content: systemPrompt },
    ...conversationHistory,
    { role: "user", content: userMessage }
  ];

  try {
    const response = await makeCustomAPICall(messages, "llama3");
    
    return response.message?.content || response.choices?.[0]?.message?.content || "";
  } catch (error) {
    console.error("Error generating chat response:", error);
    console.log("Using fallback chat response");
    
    // Fallback chat response
    const themes = sphereContext.intent.themes.join(", ");
    const mood = sphereContext.intent.mood;
    
    return `I understand you're reflecting on "${userMessage}". Based on your ${mood} mood and interest in ${themes}, it sounds like you're exploring meaningful connections. While I'm experiencing some technical limitations right now, I'd love to hear more about how these themes resonate with your current journey. What aspects feel most significant to you?`;
  }
}
