import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Heart, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { QuestionModal } from "@/components/QuestionModal";
import { ContentLanes } from "@/components/ContentLanes";
import { EmotionalChat } from "@/components/EmotionalChat";
import { DynamicBackground } from "@/components/DynamicBackground";
import { createSession, getSession } from "@/lib/api";
import { Session, ContentItem, ChatMessage } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function Home() {
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [showQuestionModal, setShowQuestionModal] = useState(true);
  const [showMainContent, setShowMainContent] = useState(false);
  const [showChatUnlock, setShowChatUnlock] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isSubmittingAnswers, setIsSubmittingAnswers] = useState(false);
  const { toast } = useToast();

  // Fetch session data if we have a session ID
  const { data: sessionData, isLoading } = useQuery({
    queryKey: ["/api/sessions", currentSession?.id],
    enabled: !!currentSession?.id && !showQuestionModal,
  });

  useEffect(() => {
    if (sessionData) {
      setCurrentSession(sessionData.session);
      setContentItems(sessionData.contentItems || []);
      setChatMessages(sessionData.chatMessages || []);
      
      // Check if chat should be unlocked
      const allViewed = Object.values(sessionData.session.lanesViewed).every((viewed: boolean) => viewed);
      if (allViewed && sessionData.session.chatUnlocked && !showChatUnlock) {
        setShowChatUnlock(true);
      }
    }
  }, [sessionData]);

  const handleQuestionSubmit = async (answers: string[]) => {
    setIsSubmittingAnswers(true);
    try {
      const response = await createSession(answers);
      setCurrentSession(response.session);
      setShowQuestionModal(false);
      setShowMainContent(true);
      
      toast({
        title: "Welcome to Hearted Nation",
        description: "Your personalized content lanes are ready to explore.",
      });
    } catch (error) {
      console.error("Error creating session:", error);
      toast({
        title: "Error",
        description: "Failed to create your session. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmittingAnswers(false);
    }
  };

  const handleLaneViewed = (lane: string) => {
    if (!currentSession) return;
    
    const updatedLanesViewed = { ...currentSession.lanesViewed, [lane]: true };
    const allViewed = Object.values(updatedLanesViewed).every(viewed => viewed);
    
    setCurrentSession({
      ...currentSession,
      lanesViewed: updatedLanesViewed,
      chatUnlocked: allViewed
    });

    if (allViewed && !showChatUnlock) {
      setShowChatUnlock(true);
    }
  };

  const handleContentUpdate = (lane: string, content: any) => {
    if (!currentSession) return;
    
    const newContentItem: ContentItem = {
      id: Math.random().toString(),
      sessionId: currentSession.id,
      lane,
      type: lane === "A" ? "nightcafe" : lane === "B" ? "public_feed" : "news",
      content,
      createdAt: new Date()
    };
    
    setContentItems(prev => [newContentItem, ...prev.filter(item => item.lane !== lane)]);
  };

  const handleNewChatMessage = (message: ChatMessage) => {
    setChatMessages(prev => [...prev, message]);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your experience...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      {/* Dynamic Background */}
      <DynamicBackground hue={currentSession?.backgroundHue || "220"} />
      
      {/* App Header */}
      <header className="relative z-10 glass border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-gray-600 to-gray-800 rounded-lg flex items-center justify-center">
                <Heart className="text-white w-4 h-4" />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">Hearted Nation</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-500">
                AI Content Synthesis
              </div>
              <Link href="/admin">
                <Button 
                  variant="ghost" 
                  size="sm"
                  data-testid="button-admin-settings"
                  className="text-gray-600 hover:text-gray-900"
                >
                  <Settings className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Question Modal */}
      <QuestionModal 
        isOpen={showQuestionModal}
        onSubmit={handleQuestionSubmit}
        isSubmitting={isSubmittingAnswers}
      />

      {/* Main Content */}
      {showMainContent && currentSession && (
        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ContentLanes 
            sessionId={currentSession.id}
            contentItems={contentItems}
            lanesViewed={currentSession.lanesViewed}
            onLaneViewed={handleLaneViewed}
            onContentUpdate={handleContentUpdate}
          />

          {/* Chat Unlock Message */}
          {showChatUnlock && !showChat && (
            <div className="mt-8 text-center animate-slide-up">
              <Card className="glass max-w-md mx-auto p-6">
                <div className="w-12 h-12 bg-gradient-to-br from-gray-600 to-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="text-white w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready for Reflection</h3>
                <p className="text-gray-600 text-sm mb-4">
                  You've explored all content lanes. Your emotional chat assistant is now available to help you synthesize insights.
                </p>
                <Button 
                  onClick={() => setShowChat(true)}
                  className="bg-gray-900 hover:bg-gray-800 text-white px-6"
                >
                  Start Reflection
                </Button>
              </Card>
            </div>
          )}
        </main>
      )}

      {/* Emotional Chat */}
      {currentSession && (
        <EmotionalChat 
          sessionId={currentSession.id}
          isOpen={showChat}
          onClose={() => setShowChat(false)}
          messages={chatMessages}
          onNewMessage={handleNewChatMessage}
        />
      )}
    </div>
  );
}
