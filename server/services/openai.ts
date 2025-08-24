import OpenAI from "openai";
import { SphereOfContent } from "@shared/schema";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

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
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result as SphereOfContent;
  } catch (error) {
    console.error("Error generating sphere of content:", error);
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

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [{ role: "user", content: prompts[lane] }],
    response_format: { type: "json_object" },
  });

  return JSON.parse(response.choices[0].message.content || "{}");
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

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: messages as any,
    max_tokens: 200,
  });

  return response.choices[0].message.content || "";
}
