import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { MessageSquareText, Send, Sparkles, User, Bot, RefreshCw, BookmarkPlus, CheckCircle2, Sprout } from 'lucide-react';

interface AgronomistChatTabProps {
  onSaveChat: (title: string, messages: ChatMessage[]) => Promise<void>;
  isSaving: boolean;
}

export const AgronomistChatTab: React.FC<AgronomistChatTabProps> = ({ onSaveChat, isSaving }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm Dr. Elena Vance, Chief Agronomist. How can I assist you with your crop field management, pathology concerns, or soil biology today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      modelUsed: 'gemini-3.5-flash',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    "How to manage Tomato Early Blight with organic fungicides?",
    "What is the best irrigation scheduling for corn during tassel stage?",
    "How do I diagnose nitrogen vs magnesium deficiency in citrus leaves?",
    "Which cover crops fix the most nitrogen before spring planting?"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend?: string) => {
    const prompt = textToSend || input;
    if (!prompt.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: prompt.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    if (!textToSend) setInput('');
    setLoading(true);
    setSavedSuccess(false);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await response.json();

      if (data.success && data.reply) {
        const assistantMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          modelUsed: data.modelUsed,
        };
        setMessages([...newMessages, assistantMsg]);
      } else {
        throw new Error(data.error || 'Failed to get chat response');
      }
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `I'm sorry, I encountered an error answering that: ${err.message || 'Server communication issue'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages([...newMessages, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveThread = async () => {
    if (messages.length <= 1) return;
    try {
      const title = messages.find(m => m.role === 'user')?.content.slice(0, 30) || 'Agronomist Chat';
      await onSaveChat(title, messages);
      setSavedSuccess(true);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-green-950 text-white rounded-2xl p-6 shadow-md border border-emerald-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-500/40 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Multi-turn Gemini AI Chatbot</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Dr. Vance • Chief Agronomist Assistant</h1>
          <p className="text-sm text-emerald-200 mt-1 max-w-xl">
            Interactive multi-turn AI consultation for soil chemistry, disease control, spray timing, and crop yield optimization.
          </p>
        </div>

        <button
          onClick={handleSaveThread}
          disabled={messages.length <= 1 || isSaving || savedSuccess}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow transition-all ${
            savedSuccess
              ? 'bg-green-500 text-emerald-950 font-bold'
              : 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold'
          }`}
        >
          {savedSuccess ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-950" />
              <span>Chat Session Saved</span>
            </>
          ) : (
            <>
              <BookmarkPlus className="w-4 h-4" />
              <span>Save Chat Session</span>
            </>
          )}
        </button>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[580px] overflow-hidden">
        
        {/* Messages Scroll Area */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/50">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';

            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
              >
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isUser ? 'bg-emerald-600 text-white' : 'bg-emerald-900 text-emerald-300'
                }`}>
                  {isUser ? <User className="w-4 h-4" /> : <Sprout className="w-4 h-4" />}
                </div>

                <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm text-xs leading-relaxed ${
                  isUser
                    ? 'bg-emerald-600 text-white rounded-tr-none'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                }`}>
                  <div className="flex items-center justify-between gap-4 mb-1 border-b border-black/10 pb-1">
                    <span className="font-bold text-[11px] opacity-90">
                      {isUser ? 'You' : 'Dr. Vance (Agronomist)'}
                    </span>
                    <span className="text-[10px] opacity-60 font-mono">{msg.timestamp}</span>
                  </div>
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {msg.modelUsed && (
                    <div className="mt-2 text-[9px] font-mono opacity-50 uppercase tracking-wider">
                      Model: {msg.modelUsed}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center space-x-3 text-xs text-slate-500">
              <div className="w-8 h-8 rounded-xl bg-emerald-900 text-emerald-300 flex items-center justify-center">
                <RefreshCw className="w-4 h-4 animate-spin" />
              </div>
              <span className="bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm italic">
                Dr. Vance is evaluating agronomic principles...
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-4 py-2 bg-slate-100/80 border-t border-slate-200 flex items-center space-x-2 overflow-x-auto scrollbar-none">
          <span className="text-[10px] font-bold text-slate-400 uppercase shrink-0">Quick Consults:</span>
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              className="text-[11px] bg-white hover:bg-emerald-50 text-slate-700 hover:text-emerald-800 px-2.5 py-1 rounded-lg border border-slate-200 transition-colors shrink-0 truncate max-w-[220px]"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="p-4 bg-white border-t border-slate-200 flex items-center space-x-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Dr. Vance about crops, leaf symptoms, fertilizers, soil pH..."
            className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="bg-emerald-600 hover:bg-emerald-500 text-white p-2.5 rounded-xl shadow disabled:opacity-50 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>
    </div>
  );
};
