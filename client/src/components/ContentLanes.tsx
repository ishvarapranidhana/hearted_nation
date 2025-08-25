import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Search, Filter, Palette, Loader2 } from "lucide-react";
import { ContentItem } from "@/lib/types";
import { steerLaneContent, markLaneViewed } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface ContentLanesProps {
  sessionId: string;
  contentItems: ContentItem[];
  lanesViewed: { A: boolean; B: boolean; C: boolean };
  onLaneViewed: (lane: string) => void;
  onContentUpdate: (lane: string, content: any) => void;
}

export function ContentLanes({ 
  sessionId, 
  contentItems, 
  lanesViewed,
  onLaneViewed,
  onContentUpdate
}: ContentLanesProps) {
  const [steerInputs, setSteerInputs] = useState({ A: "", B: "", C: "" });
  const [isLoading, setIsLoading] = useState({ A: false, B: false, C: false });
  const { toast } = useToast();

  const [processedLanes, setProcessedLanes] = useState(new Set<string>());

  const handleLaneScroll = async (lane: string) => {
    if (!lanesViewed[lane as keyof typeof lanesViewed] && !processedLanes.has(lane)) {
      setProcessedLanes(prev => new Set(prev).add(lane));
      try {
        await markLaneViewed(sessionId, lane);
        onLaneViewed(lane);
      } catch (error) {
        console.error("Error marking lane as viewed:", error);
        // Remove from processed on error so it can be retried
        setProcessedLanes(prev => {
          const newSet = new Set(prev);
          newSet.delete(lane);
          return newSet;
        });
      }
    }
  };

  const handleSteer = async (lane: string) => {
    const input = steerInputs[lane as keyof typeof steerInputs];
    if (!input.trim()) return;

    setIsLoading(prev => ({ ...prev, [lane]: true }));
    try {
      const result = await steerLaneContent(sessionId, lane, input);
      onContentUpdate(lane, result.content);
      setSteerInputs(prev => ({ ...prev, [lane]: "" }));
      toast({
        title: "Content updated",
        description: `Lane ${lane} has been refreshed with new content.`,
      });
    } catch (error) {
      console.error("Error steering content:", error);
      toast({
        title: "Error",
        description: "Failed to update content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(prev => ({ ...prev, [lane]: false }));
    }
  };

  const getLaneContent = (lane: string) => {
    const item = contentItems.find(item => item.lane === lane);
    return item?.content || [];
  };

  const lanes = [
    {
      id: "A",
      title: "Creative Inspiration",
      description: "AI-generated art reflecting your emotional themes",
      icon: Palette,
      color: "purple-500",
      content: getLaneContent("A"),
      placeholder: "Steer this lane's direction...",
    },
    {
      id: "B", 
      title: "World Connections",
      description: "Real-world imagery matching your interests",
      icon: Search,
      color: "blue-500",
      content: getLaneContent("B"),
      placeholder: "Refine what you want to see...",
    },
    {
      id: "C",
      title: "Current Pulse", 
      description: "Relevant news filtered through your perspective",
      icon: Filter,
      color: "green-500",
      content: getLaneContent("C"),
      placeholder: "Focus on specific topics...",
    }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {lanes.map((lane) => (
        <Card key={lane.id} className="glass overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-900">{lane.title}</h3>
              <div className={`w-2 h-2 bg-${lane.color} rounded-full`} />
            </div>
            <p className="text-sm text-gray-600">{lane.description}</p>
          </div>

          {/* Content Display */}
          <div 
            className="p-6 space-y-4 max-h-96 overflow-y-auto custom-scrollbar"
            onScroll={(e) => {
              const element = e.currentTarget;
              if (element.scrollTop > 50 && !lanesViewed[lane.id as keyof typeof lanesViewed]) {
                handleLaneScroll(lane.id);
              }
            }}
          >
            {lane.id === "A" && lane.content.map((item: any, index: number) => (
              <div key={index} className="group relative overflow-hidden rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
                <img 
                  src={item.url} 
                  alt={item.prompt}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute bottom-3 left-3 text-white text-xs">
                    <div>{item.prompt}</div>
                    <div className="text-gray-300">{item.attribution}</div>
                  </div>
                </div>
              </div>
            ))}

            {lane.id === "B" && lane.content.map((item: any, index: number) => (
              <div key={index} className="group relative overflow-hidden rounded-xl shadow-sm hover:shadow-md transition-all duration-300">
                <img 
                  src={item.url} 
                  alt={item.tags?.join(", ")}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute bottom-3 left-3 text-white text-xs">
                    <div>{item.tags?.join(", ")}</div>
                    <div className="text-gray-300">{item.attribution}</div>
                  </div>
                </div>
              </div>
            ))}

            {lane.id === "C" && lane.content.map((item: any, index: number) => (
              <div key={index} className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors duration-200 cursor-pointer">
                <h4 className="font-medium text-gray-900 text-sm mb-2">{item.title}</h4>
                <p className="text-gray-600 text-xs mb-2">{item.summary}</p>
                <div className="flex justify-between items-center text-xs text-gray-500">
                  <span>{item.source}</span>
                  <span>{item.time}</span>
                </div>
              </div>
            ))}

            {lane.content.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <lane.icon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Content is loading...</p>
                {/* Show sample content while loading */}
                {lane.id === "A" && (
                  <div className="mt-4 space-y-4">
                    <div className="bg-gray-100 rounded-xl h-48 flex items-center justify-center">
                      <span className="text-gray-400">AI Art Preview</span>
                    </div>
                  </div>
                )}
                {lane.id === "B" && (
                  <div className="mt-4 space-y-4">
                    <div className="bg-gray-100 rounded-xl h-48 flex items-center justify-center">
                      <span className="text-gray-400">Image Preview</span>
                    </div>
                  </div>
                )}
                {lane.id === "C" && (
                  <div className="mt-4 space-y-4">
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Lane Input */}
          <div className="p-6 border-t border-gray-100 bg-gray-50/50">
            <div className="flex space-x-3">
              <Input 
                placeholder={lane.placeholder}
                value={steerInputs[lane.id as keyof typeof steerInputs]}
                onChange={(e) => setSteerInputs(prev => ({ ...prev, [lane.id]: e.target.value }))}
                onKeyPress={(e) => e.key === "Enter" && handleSteer(lane.id)}
                className="flex-1 text-sm"
              />
              <Button 
                onClick={() => handleSteer(lane.id)}
                disabled={isLoading[lane.id as keyof typeof isLoading] || !steerInputs[lane.id as keyof typeof steerInputs].trim()}
                className="bg-gray-900 hover:bg-gray-800 text-white px-4 relative overflow-hidden transition-all duration-200"
              >
                {isLoading[lane.id as keyof typeof isLoading] ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {isLoading[lane.id as keyof typeof isLoading] && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-pulse"></div>
                )}
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
