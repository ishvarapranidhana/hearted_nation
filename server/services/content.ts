import { SphereOfContent } from "@shared/schema";

export async function fetchNightCafeContent(prompts: string[]): Promise<any[]> {
  // In production, this would fetch from https://creator.nightcafe.studio/u/cetacean
  // For now, return structured placeholders that will be populated by the frontend
  return prompts.map((prompt, index) => ({
    url: `https://images.unsplash.com/photo-${1618005182384 + index}?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600`,
    prompt,
    attribution: "NightCafe Studio"
  }));
}

export async function fetchPublicImages(keywords: string[]): Promise<any[]> {
  // In production, this would query Unsplash/Flickr APIs
  const imageIds = [
    "1551632811-561732d1e306", // forest hiking
    "1478131143081-80f7f84ca84d", // friends campfire
    "1506905925346-21bda4d32df4", // dreamy landscape
    "1441974231531-c6227db76b6e", // mountain sunset
  ];

  return keywords.slice(0, 4).map((keyword, index) => ({
    url: `https://images.unsplash.com/photo-${imageIds[index] || imageIds[0]}?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600`,
    tags: keyword.split(" "),
    attribution: "© Unsplash"
  }));
}

export async function fetchNewsContent(topics: string[]): Promise<any[]> {
  // In production, this would fetch from NewsAPI/RSS feeds
  const newsTemplates = [
    {
      title: "Scientists Discover New Benefits of Nature Therapy",
      summary: "Recent studies show that spending time in natural environments can significantly improve mental health and emotional well-being.",
      facts: ["30% improvement in mood", "Reduced cortisol levels", "Enhanced cognitive function"],
      source: "Health News",
      time: "2 hours ago"
    },
    {
      title: "Community Art Project Brings Neighbors Together", 
      summary: "Local initiative creates murals that celebrate shared experiences and strengthen community bonds across diverse neighborhoods.",
      facts: ["12 murals completed", "200+ participants", "3 neighborhoods involved"],
      source: "Community News",
      time: "4 hours ago"
    },
    {
      title: "Tech Innovation Helps Connect Isolated Seniors",
      summary: "New digital platforms are helping elderly individuals maintain meaningful social connections and reduce loneliness.",
      facts: ["50% reduction in loneliness", "1000+ seniors connected", "Available in 5 cities"],
      source: "Tech Today", 
      time: "6 hours ago"
    }
  ];

  return newsTemplates.slice(0, topics.length);
}

export function generateBackgroundHue(inputText: string): string {
  if (!inputText) return "220";
  
  let hash = 0;
  for (let i = 0; i < inputText.length; i++) {
    const char = inputText.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  
  return Math.abs(hash % 360).toString();
}
