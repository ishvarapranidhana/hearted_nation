import { SphereOfContent } from "@shared/schema";

export async function fetchNightCafeContent(prompts: string[]): Promise<any[]> {
  // In production, this would fetch from https://creator.nightcafe.studio/u/cetacean
  // For now, return structured placeholders with working Unsplash images
  const artImageIds = [
    "1541701494587-cb58502866ab", // abstract art
    "1550684848-fac1c5b4e853", // colorful painting  
    "1578662996442-48f979d6ed75", // digital art
    "1558618666-fcd25c85cd64", // artistic landscape
    "1506905925346-21bda4d32df4", // dreamy art
    "1513475382585-d06e58bcb0e0", // palette colors
    "1578321017543-206b2589d4da", // vibrant creation
    "1507133750040-4a8f57021571", // artistic expression
    "1460667262239-f8d3d9dc0894", // watercolor style
    "1578662996442-374c78d981b7"  // modern art
  ];

  return prompts.map((prompt, index) => ({
    url: `https://images.unsplash.com/photo-${artImageIds[index % artImageIds.length]}?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600`,
    prompt,
    attribution: "NightCafe Studio"
  }));
}

export async function fetchPublicImages(keywords: string[]): Promise<any[]> {
  // In production, this would query Unsplash/Flickr APIs
  const imageIds = [
    "1551632811-561732d1e306", // forest hiking
    "1478131143081-80f7f84ca84d", // friends campfire
    "1441974231531-c6227db76b6e", // mountain sunset
    "1472214103451-9374bd1d04bc", // nature scene
    "1506905925346-21bda4d32df4", // dreamy landscape
    "1518837695005-2083093ee35b", // ocean view
    "1519904981063-e876138fcdb8", // urban life
    "1542273917363-3b1817f69a2d", // community
    "1493612284216-ee3ead1e6d81", // travel adventure
    "1469474968028-56623f02e42e", // connection
    "1511593358241-7de37b8d5364", // celebration
    "1517486808906-6ca8b3f04846"  // human moments
  ];

  return keywords.slice(0, Math.max(keywords.length, 3)).map((keyword, index) => ({
    url: `https://images.unsplash.com/photo-${imageIds[index % imageIds.length]}?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600`,
    tags: Array.isArray(keyword) ? keyword : [keyword],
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
