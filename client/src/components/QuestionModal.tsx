import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, ChevronRight, Loader2 } from "lucide-react";

interface QuestionModalProps {
  onSubmit: (answers: string[]) => void;
  isOpen: boolean;
  isSubmitting?: boolean;
}

const questions = [
  {
    text: "What aspects of life bring you the most joy?",
    description: "Share what genuinely makes you feel alive and fulfilled. This helps us understand your emotional landscape."
  },
  {
    text: "When you face challenges, what gives you strength?",
    description: "Tell us about your sources of resilience and what helps you navigate difficult times."
  },
  {
    text: "How do you prefer to connect with the world around you?",
    description: "Describe your relationship with community, nature, creativity, or other meaningful connections."
  }
];

export function QuestionModal({ onSubmit, isOpen, isSubmitting = false }: QuestionModalProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<string[]>(["", "", ""]);
  const [currentAnswer, setCurrentAnswer] = useState("");

  const handleContinue = () => {
    if (!currentAnswer.trim()) return;

    const newAnswers = [...answers];
    newAnswers[currentQuestion] = currentAnswer.trim();
    setAnswers(newAnswers);

    if (currentQuestion < 2) {
      setCurrentQuestion(prev => prev + 1);
      setCurrentAnswer(newAnswers[currentQuestion + 1] || "");
    } else {
      onSubmit(newAnswers);
    }
  };

  const handleSkip = () => {
    if (currentQuestion < 2) {
      setCurrentQuestion(prev => prev + 1);
      setCurrentAnswer(answers[currentQuestion + 1] || "");
    } else {
      const filteredAnswers = answers.filter(a => a.trim());
      if (filteredAnswers.length > 0) {
        onSubmit(answers);
      }
    }
  };

  if (!isOpen) return null;

  const progress = ((currentQuestion + 1) / 3) * 100;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
      <Card className="max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto glass">
        <CardContent className="p-0">
          {/* Header */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-gray-900">Getting to Know You</h2>
              <div className="text-sm text-gray-500">
                {currentQuestion + 1} of 3
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-gray-600 to-gray-800 h-2 rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Previous Questions */}
          {currentQuestion > 0 && (
            <div className="space-y-2">
              {answers.slice(0, currentQuestion).map((answer, index) => (
                <div key={index} className="px-6 py-3 border-b border-gray-100 bg-gray-50">
                  <div className="text-sm font-medium text-gray-700 mb-1">
                    Question {index + 1}
                  </div>
                  <div className="text-sm text-gray-600 mb-1">
                    {questions[index].text}
                  </div>
                  <div className="text-xs text-gray-500 truncate">
                    {answer}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Current Question */}
          <div className="p-6">
            <div className="mb-6">
              <h3 className="text-lg font-medium text-gray-900 mb-3">
                {questions[currentQuestion].text}
              </h3>
              <p className="text-gray-600 text-sm">
                {questions[currentQuestion].description}
              </p>
            </div>

            <Textarea
              value={currentAnswer}
              onChange={(e) => setCurrentAnswer(e.target.value)}
              placeholder="Express yourself freely..."
              className="min-h-24 bg-gray-50 focus:bg-white transition-all duration-200"
              rows={4}
            />

            <div className="flex justify-between items-center mt-6">
              <Button 
                variant="ghost"
                onClick={handleSkip}
                className="text-gray-500 hover:text-gray-700"
              >
                Skip for now
              </Button>
              <Button 
                onClick={handleContinue}
                className="bg-gray-900 hover:bg-gray-800 text-white px-6 btn-animated relative overflow-hidden"
                disabled={(!currentAnswer.trim() && currentQuestion === 2) || isSubmitting}
              >
                {isSubmitting && currentQuestion === 2 ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Creating...
                  </>
                ) : (
                  <>
                    {currentQuestion === 2 ? "Complete" : "Continue"}
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </>
                )}
                {isSubmitting && currentQuestion === 2 && (
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-shimmer"></div>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
