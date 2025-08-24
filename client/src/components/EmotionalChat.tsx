import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Heart, Send, X, Bot, User } from "lucide-react";
import { ChatMessage } from "@/lib/types";
import { sendChatMessage } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface EmotionalChatProps {
  sessionId: string;
  isOpen: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onNewMessage: (message: ChatMessage) => void;
}

export function EmotionalChat({ 
  sessionId, 
  isOpen, 
  onClose, 
  messages, 
  onNewMessage 
}: EmotionalChatProps) {
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessageText = inputMessage.trim();
    setInputMessage("");
    setIsLoading(true);

    try {
      const response = await sendChatMessage(sessionId, userMessageText);
      onNewMessage(response.message);
    } catch (error) {
      console.error("Error sending chat message:", error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <Card className="max-w-lg w-full mx-4 max-h-[80vh] flex flex-col glass">
        {/* Chat Header */}
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-gray-600 to-gray-800 rounded-full flex items-center justify-center">
              <Heart className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Emotional Assistant</h3>
              <p className="text-xs text-gray-500">Here to help you reflect and connect</p>
            </div>
          </div>
          <Button 
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-6 space-y-4 overflow-y-auto min-h-96 custom-scrollbar">
          {messages.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Heart className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Start a conversation to reflect on your content journey...</p>
            </div>
          )}

          {messages.map((message) => (
            <div 
              key={message.id}
              className={`flex space-x-3 ${message.role === 'user' ? 'justify-end' : ''}`}
            >
              {message.role === 'assistant' && (
                <div className="w-6 h-6 bg-gradient-to-br from-gray-600 to-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="w-3 h-3 text-white" />
                </div>
              )}
              
              <div className={`flex-1 max-w-xs rounded-2xl p-4 ${
                message.role === 'assistant' 
                  ? 'bg-gray-50' 
                  : 'bg-gray-900 text-white ml-auto'
              }`}>
                <p className="text-sm">{message.content}</p>
                <div className={`text-xs mt-2 ${
                  message.role === 'assistant' ? 'text-gray-500' : 'text-gray-300'
                }`}>
                  {formatTime(message.timestamp)}
                </div>
              </div>

              {message.role === 'user' && (
                <div className="w-6 h-6 bg-gray-300 rounded-full flex-shrink-0 flex items-center justify-center">
                  <User className="w-3 h-3 text-gray-600" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex space-x-3">
              <div className="w-6 h-6 bg-gradient-to-br from-gray-600 to-gray-800 rounded-full flex items-center justify-center flex-shrink-0">
                <Bot className="w-3 h-3 text-white" />
              </div>
              <div className="flex-1 bg-gray-50 rounded-2xl p-4">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <div className="p-6 border-t border-gray-100">
          <div className="flex space-x-3">
            <Input 
              placeholder="Share your thoughts and feelings..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
              disabled={isLoading}
              className="flex-1 text-sm"
            />
            <Button 
              onClick={handleSendMessage}
              disabled={isLoading || !inputMessage.trim()}
              className="bg-gray-900 hover:bg-gray-800 text-white px-4"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <div className="text-xs text-gray-500 mt-2">
            AI responses limited to 120 words for focused reflection
          </div>
        </div>
      </Card>
    </div>
  );
}
