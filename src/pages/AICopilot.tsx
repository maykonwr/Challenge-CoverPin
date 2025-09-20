import React, { useState } from 'react';
import { 
  Bot, 
  Send, 
  Lightbulb, 
  AlertTriangle, 
  TrendingUp,
  User,
  Sparkles,
  MessageSquare,
  Target,
  Clock,
  Brain,
  Zap,
  Activity
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import aiService from '../services/aiService';

const AICopilot = () => {
  const { state } = useApp();
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    {
      id: 1,
      type: 'ai',
      message: "Hello! I'm your AI Sales Assistant powered by advanced machine learning algorithms. I've analyzed your lead data and I'm ready to provide intelligent insights, predictive analytics, and strategic recommendations. How can I help optimize your sales performance today?",
      timestamp: new Date().toISOString()
    }
  ]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleSendMessage = () => {
    if (!message.trim()) return;
    
    setIsAnalyzing(true);

    const userMessage = {
      id: chatHistory.length + 1,
      type: 'user',
      message: message,
      timestamp: new Date().toISOString()
    };

    // Generate AI response using the AI service
    const aiResponse = {
      id: chatHistory.length + 2,
      type: 'ai',
      message: aiService.generateAIResponse(message, state.leads),
      timestamp: new Date().toISOString()
    };

    setTimeout(() => {
      setIsAnalyzing(false);
    }, 1000);

    setChatHistory([...chatHistory, userMessage, aiResponse]);
    setMessage('');
  };

  const handleQuickAction = (action: string) => {
    setMessage(action);
  };

  const quickActions = [
    "Analyze my pipeline performance",
    "What should I do next?",
    "Show me high-risk leads",
    "Forecast my revenue",
    "Which leads should I prioritize?",
    "Analyze lead source performance"
  ];

  // Generate real-time AI insights
  const aiInsights = aiService.generateInsights(state.leads).slice(0, 4);
  const pipelineAnalysis = aiService.analyzePipeline(state.leads);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Brain className="w-8 h-8 mr-3 text-primary-600" />
              AI Sales Assistant
            </h1>
            <p className="text-gray-600 mt-1">
              Advanced AI-powered lead analysis and sales optimization
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center px-3 py-1 bg-success-100 text-success-800 rounded-full text-sm">
              <Activity className="w-4 h-4 mr-1" />
              AI Active
            </div>
            <div className="text-sm text-gray-500">
              Analyzing {state.leads.length} leads
            </div>
          </div>
        </div>
      </div>

      {/* AI Performance Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Conversion Prediction</p>
              <p className="text-xl font-bold text-primary-600">{pipelineAnalysis.conversionRate.toFixed(1)}%</p>
            </div>
            <Target className="w-8 h-8 text-primary-600" />
          </div>
        </div>
        
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pipeline Value</p>
              <p className="text-xl font-bold text-success-600">${pipelineAnalysis.totalValue.toLocaleString()}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-success-600" />
          </div>
        </div>
        
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">AI Insights</p>
              <p className="text-xl font-bold text-warning-600">{aiInsights.length}</p>
            </div>
            <Lightbulb className="w-8 h-8 text-warning-600" />
          </div>
        </div>
        
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg Lead Score</p>
              <p className="text-xl font-bold text-purple-600">{pipelineAnalysis.averageScore.toFixed(0)}</p>
            </div>
            <Zap className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <div className="card h-[600px] flex flex-col">
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-purple-600 rounded-full flex items-center justify-center mr-3">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">AI Sales Assistant</h3>
                  <p className="text-sm text-success-600 flex items-center">
                    <div className="w-2 h-2 bg-success-500 rounded-full mr-2 animate-pulse"></div>
                    Analyzing & Learning
                  </p>
                </div>
              </div>
              {isAnalyzing && (
                <div className="flex items-center text-sm text-primary-600">
                  <div className="loading-spinner mr-2"></div>
                  Processing...
                </div>
              )}
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatHistory.map((chat) => (
                <div key={chat.id} className={`flex ${chat.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                    chat.type === 'user' 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-gradient-to-r from-gray-100 to-gray-50 text-gray-900 border border-gray-200'
                  }`}>
                    <div className="whitespace-pre-wrap text-sm leading-relaxed">{chat.message}</div>
                    <p className={`text-xs mt-2 ${
                      chat.type === 'user' ? 'text-primary-200' : 'text-gray-500'
                    }`}>
                      {new Date(chat.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="p-4 border-t border-gray-200">
              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-2">Quick Actions:</p>
                <div className="flex flex-wrap gap-2">
                  {quickActions.map((action, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuickAction(action)}
                      className="px-3 py-1 text-xs bg-primary-50 text-primary-700 rounded-full hover:bg-primary-100 transition-colors border border-primary-200"
                    >
                      {action}
                    </button>
                  ))}
                </div>
              </div>

              {/* Message Input */}
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask me anything about your leads, pipeline, or sales strategy..."
                  className="flex-1 form-input"
                  disabled={isAnalyzing}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!message.trim() || isAnalyzing}
                  className="btn-primary px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className="space-y-6">
          {/* Real-time AI Insights */}
          <div className="card p-6">
            <div className="flex items-center mb-4">
              <Sparkles className="w-5 h-5 text-warning-500 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">AI Insights</h3>
              <span className="ml-auto text-xs bg-primary-100 text-primary-800 px-2 py-1 rounded-full">
                Real-time
              </span>
            </div>
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {aiInsights.map((insight) => {
                const IconComponent = insight.type === 'suggestion' ? Lightbulb : 
                                   insight.type === 'warning' ? AlertTriangle : 
                                   insight.type === 'opportunity' ? TrendingUp : Target;
                const colorClass = insight.type === 'suggestion' ? 'text-blue-600' :
                                 insight.type === 'warning' ? 'text-warning-600' : 
                                 insight.type === 'opportunity' ? 'text-success-600' : 'text-purple-600';
                const bgClass = insight.type === 'suggestion' ? 'bg-blue-50' :
                               insight.type === 'warning' ? 'bg-warning-50' : 
                               insight.type === 'opportunity' ? 'bg-success-50' : 'bg-purple-50';
                
                return (
                  <div key={insight.id} className={`p-3 ${bgClass} rounded-lg border-l-4 ${
                    insight.type === 'suggestion' ? 'border-blue-400' :
                    insight.type === 'warning' ? 'border-warning-400' : 
                    insight.type === 'opportunity' ? 'border-success-400' : 'border-purple-400'
                  }`}>
                    <div className="flex items-start">
                      <IconComponent className={`w-4 h-4 mt-0.5 mr-2 ${colorClass}`} />
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900">{insight.title}</h4>
                        <p className="text-xs text-gray-600 mt-1 leading-relaxed">{insight.description}</p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center">
                            <div className="w-16 bg-gray-200 rounded-full h-1 mr-2">
                              <div 
                                className={`h-1 rounded-full ${
                                  insight.confidence > 0.8 ? 'bg-success-500' :
                                  insight.confidence > 0.6 ? 'bg-warning-500' : 'bg-error-500'
                                }`}
                                style={{ width: `${insight.confidence * 100}%` }}
                              ></div>
                            </div>
                            <span className="text-xs text-gray-500">{Math.round(insight.confidence * 100)}%</span>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            insight.priority === 'urgent' ? 'bg-error-100 text-error-800' :
                            insight.priority === 'high' ? 'bg-warning-100 text-warning-800' :
                            insight.priority === 'medium' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {insight.priority}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pipeline Health */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pipeline Health</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Target className="w-4 h-4 text-primary-600 mr-2" />
                  <span className="text-sm text-gray-600">Conversion Rate</span>
                </div>
                <div className="flex items-center">
                  <span className="text-sm font-medium text-gray-900 mr-2">{pipelineAnalysis.conversionRate.toFixed(1)}%</span>
                  <div className={`w-2 h-2 rounded-full ${
                    pipelineAnalysis.conversionRate > 20 ? 'bg-success-500' :
                    pipelineAnalysis.conversionRate > 15 ? 'bg-warning-500' : 'bg-error-500'
                  }`}></div>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <TrendingUp className="w-4 h-4 text-success-600 mr-2" />
                  <span className="text-sm text-gray-600">Pipeline Value</span>
                </div>
                <span className="text-sm font-medium text-gray-900">${pipelineAnalysis.totalValue.toLocaleString()}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Zap className="w-4 h-4 text-purple-600 mr-2" />
                  <span className="text-sm text-gray-600">Avg Lead Quality</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{pipelineAnalysis.averageScore.toFixed(0)}/100</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <User className="w-4 h-4 text-blue-600 mr-2" />
                  <span className="text-sm text-gray-600">Active Leads</span>
                </div>
                <span className="text-sm font-medium text-gray-900">{state.leads.filter(l => !['won', 'lost'].includes(l.status)).length}</span>
              </div>
            </div>
          </div>

          {/* Top Recommendations */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendations</h3>
            <div className="space-y-3">
              {pipelineAnalysis.recommendations.slice(0, 3).map((rec, index) => (
                <div key={index} className="p-3 bg-primary-50 rounded-lg border-l-4 border-primary-400">
                  <p className="text-sm text-primary-900">{rec}</p>
                </div>
              ))}
              
              {pipelineAnalysis.bottlenecks.length > 0 && (
                <div className="p-3 bg-warning-50 rounded-lg border-l-4 border-warning-400">
                  <p className="text-sm font-medium text-warning-900">Bottleneck Detected</p>
                  <p className="text-xs text-warning-700 mt-1">{pipelineAnalysis.bottlenecks[0]}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AICopilot;