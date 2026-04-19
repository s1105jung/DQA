import { useState, useRef, useEffect } from 'react';
import { Renderer } from "@json-render/react";
import { registry } from "@/catalog/registry";
import { chatApi } from "@/api/chatApi";

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  spec?: any;
}

const SUGGESTED_PROMPTS = [
  "Show me error trends for the last 24 hours",
  "What is the current service health status?",
  "Show log distribution by severity",
];

function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId] = useState(() => crypto.randomUUID());
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chatApi.sendMessage(text, sessionId);
      setMessages((prev) => [...prev, {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: response.text,
        spec: response.spec,
      }]);
    } catch {
      setMessages((prev) => [...prev, {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: "Sorry, an error occurred while processing your request.",
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Chat Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pb-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-6">
            <div className="max-w-md">
              <h2 className="text-2xl font-semibold mb-2">DQA AI Assistant</h2>
              <p className="text-slate-400 mb-6">Ask questions about your system logs, error patterns, or service health.</p>
              <div className="grid gap-3">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    className="p-3 text-sm text-left bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors text-slate-300"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl p-4 ${
              msg.role === 'user'
                ? 'bg-accent text-white rounded-tr-sm'
                : 'bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700'
            }`}>
              <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
              {msg.spec && (
                <div className="mt-4 pt-4 border-t border-slate-600">
                  <Renderer registry={registry} spec={msg.spec} />
                </div>
              )}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 text-slate-400 rounded-2xl rounded-tl-sm p-4 animate-pulse border border-slate-700">
              Analyzing logs...
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="pt-4 border-t border-border">
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about error trends, service health..."
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-accent transition-all"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-accent hover:bg-accent/80 disabled:bg-slate-700 disabled:text-slate-500 text-white px-6 py-3 rounded-lg font-medium transition-colors"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChatbotPage;
