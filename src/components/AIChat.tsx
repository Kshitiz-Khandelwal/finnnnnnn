import { useState } from "react";
import { useQuery, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";

export function AIChat() {
  const [messages, setMessages] = useState<Array<{id: string, text: string, sender: 'user' | 'ai'}>>([
    { id: '1', text: "Hello! I'm FinPal, your AI financial advisor. How can I help you today?", sender: 'ai' }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Get user data for context
  const userProfile = useQuery(api.dashboard.getUserProfile);
  const userStats = useQuery(api.dashboard.getDashboardStats);
  const userGoals = useQuery(api.dashboard.getGoals);
  const recentTransactions = useQuery(api.dashboard.getRecentTransactions);
  const insights = useQuery(api.dashboard.getInsights);

  // AI chat action
  const chatWithAI = useAction(api.ai.getAIAdvice);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      text: inputMessage,
      sender: 'user' as const
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);

    try {
      // Prepare context for AI
      const context = {
        profile: userProfile ? {
          name: userProfile.name,
          monthlyIncome: userProfile.monthlyIncome,
          monthlyExpenses: userProfile.monthlyExpenses,
          savings: userStats?.totalSavings,
          financialScore: userProfile.financialScore,
          age: userProfile.age,
          financialGoals: userProfile.financialGoals
        } : null,
        stats: userStats ? {
          monthlyIncome: userStats.monthlyIncome,
          monthlyExpenses: userStats.monthlyExpenses,
          totalSavings: userStats.totalSavings,
          financialScore: userStats.financialScore,
          netSavings: userStats.netSavings
        } : null,
        goals: userGoals || [],
        recentTransactions: recentTransactions?.slice(0, 5) || [],
        insights: insights || []
      };

      const aiResponse = await chatWithAI({
        message: inputMessage,
        includeContext: true
      });

      const aiMessage = {
        id: (Date.now() + 1).toString(),
        text: aiResponse?.response || "I'm sorry, I couldn't process your request right now. Please try again.",
        sender: 'ai' as const
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error("Error chatting with AI:", error);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        text: "I'm experiencing some technical difficulties. Please try again later.",
        sender: 'ai' as const
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Quick action buttons
  const quickActions = [
    "How can I improve my financial score?",
    "What should I budget for this month?",
    "Help me plan for my goals",
    "Analyze my spending patterns"
  ];

  const handleQuickAction = (action: string) => {
    setInputMessage(action);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-sm border">
        {/* Header */}
        <div className="border-b border-gray-200 p-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-r from-teal-500 to-blue-500 rounded-full flex items-center justify-center text-white text-xl">
              🤖
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">FinPal AI Assistant</h1>
              <p className="text-gray-600">Your personal financial advisor powered by AI</p>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="h-96 overflow-y-auto p-6 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.sender === 'user'
                    ? 'bg-teal-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.text}</p>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-900 max-w-xs lg:max-w-md px-4 py-2 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teal-600"></div>
                  <span className="text-sm">FinPal is thinking...</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="border-t border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-3">Quick actions:</p>
          <div className="flex flex-wrap gap-2">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => handleQuickAction(action)}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700 transition-colors"
              >
                {action}
              </button>
            ))}
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex gap-3">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask FinPal anything about your finances..."
              className="flex-1 resize-none border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
              rows={2}
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || isLoading}
              className="px-6 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
