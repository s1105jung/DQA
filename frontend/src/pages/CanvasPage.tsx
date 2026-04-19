import { useState, useEffect } from 'react';
import { Renderer } from "@json-render/react";
import { registry } from "@/catalog/registry";
import { chatApi } from "@/api/chatApi";

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

const SUGGESTED_PROMPTS = [
  "Show me error trends for the last 24 hours",
  "What is the current service health status?",
  "Show log distribution by severity",
  "Compare error rates across services",
];

export default function CanvasPage() {
  const [sessionId] = useState(() => crypto.randomUUID());
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentSpec, setCurrentSpec] = useState<any>(null);
  const [inputValue, setInputValue] = useState("");
  const [leftWidth, setLeftWidth] = useState(40);
  const [isResizing, setIsResizing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const container = document.getElementById('canvas-container');
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const newWidth = ((e.clientX - rect.left) / rect.width) * 100;
      if (newWidth >= 25 && newWidth <= 75) {
        setLeftWidth(newWidth);
      }
    };
    const handleMouseUp = () => setIsResizing(false);

    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return;
    setMessages(prev => [...prev, { role: 'user', text }]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await chatApi.sendMessage(text, sessionId);
      setMessages(prev => [...prev, { role: 'assistant', text: response.text }]);
      if (response.spec) setCurrentSpec(response.spec);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: "Error: Failed to fetch response." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const componentCount = currentSpec
    ? (JSON.stringify(currentSpec).match(/"type":/g) || []).length
    : 0;

  return (
    <div id="canvas-container" className="flex h-[calc(100vh-8rem)] select-none">
      {/* Left Panel: Chat */}
      <div className="flex flex-col h-full" style={{ width: `${leftWidth}%` }}>
        <div className="p-3 border-b border-border flex justify-between items-center">
          <h2 className="text-sm font-semibold">Chat</h2>
          <span className="text-xs text-slate-500 font-mono">{sessionId.slice(0, 8)}</span>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <p className="text-sm text-slate-400">Ask a question to generate a visualization</p>
              <div className="grid gap-2 w-full max-w-xs">
                {SUGGESTED_PROMPTS.map(prompt => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt)}
                    className="p-2 text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors text-left text-slate-300"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-3 rounded-xl text-sm ${
                msg.role === 'user'
                  ? 'bg-accent text-slate-900 rounded-tr-sm'
                  : 'bg-slate-800 text-slate-200 rounded-tl-sm border border-slate-700'
              }`}>
                {msg.text}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-800 p-3 rounded-xl rounded-tl-sm border border-slate-700">
                <div className="flex space-x-1">
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" />
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="p-3 border-t border-border">
          <form onSubmit={(e) => { e.preventDefault(); handleSend(inputValue); }} className="flex gap-2">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about your log data..."
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
            />
            <button
              disabled={isLoading}
              className="bg-accent text-slate-900 px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      </div>

      {/* Resizable Divider */}
      <div
        onMouseDown={() => setIsResizing(true)}
        className={`w-[3px] cursor-col-resize transition-colors flex-shrink-0 ${
          isResizing ? 'bg-accent' : 'bg-border hover:bg-slate-600'
        }`}
      />

      {/* Right Panel: Canvas Preview */}
      <div className="flex-1 h-full flex flex-col overflow-hidden">
        <div className="h-12 border-b border-border flex items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-400">Canvas Preview</span>
            {currentSpec && (
              <span className="text-xs bg-slate-800 px-2 py-0.5 rounded border border-slate-700 text-slate-400">
                {componentCount} components
              </span>
            )}
          </div>
          <button
            onClick={() => setCurrentSpec(null)}
            disabled={!currentSpec}
            className="text-xs text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
          >
            Clear
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6">
          {currentSpec ? (
            <Renderer registry={registry} spec={currentSpec} />
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2">
              <svg className="w-10 h-10 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-sm">No visualization yet</p>
              <p className="text-xs text-slate-600">Ask a question in the chat to generate one</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
