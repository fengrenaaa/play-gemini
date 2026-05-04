'use client';

import { useChat } from '@ai-sdk/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useRef, useEffect, useState } from 'react';

export default function Chat() {
  const { messages = [], sendMessage, status } = useChat() as any || {};
  const [input, setInput] = useState('');
  const isLoading = status === 'submitted' || status === 'streaming';
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the bottom of the chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSuggestionClick = (text: string) => {
    if (sendMessage) {
      sendMessage({ text });
    }
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading || !sendMessage) return;
    sendMessage({ text: input });
    setInput('');
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 py-4 px-6 fixed top-0 w-full z-10 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-tight text-slate-800">
          <span className="text-indigo-600">Gemini</span> Document Assistant
        </h1>
        <div className="text-sm px-3 py-1 bg-green-100 text-green-800 rounded-full font-medium shadow-inner flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
          <span>Context Loaded</span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto pt-24 pb-36 px-4 shadow-sm bg-white min-h-screen">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-6 pt-20">
            <div className="p-4 bg-indigo-50 rounded-full">
              <svg className="w-12 h-12 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <p className="text-lg text-center max-w-lg font-medium text-slate-600">
              I have read the DBS rates, Mortgage EDM, and CTG/CTB SORA Pricing Packages. Ask me anything!
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-lg mt-8 text-sm">
                <button 
                  onClick={() => handleSuggestionClick('Can you summarize the DBS rates?')} 
                  className="p-3 border rounded-xl border-slate-200 hover:bg-slate-50 transition text-left shadow-sm hover:shadow"
                >
                  <span className="font-semibold text-slate-700 block mb-1">DBS Rates</span>
                  <span className="text-slate-500">Can you summarize the DBS rates?</span>
                </button>
                <button 
                  onClick={() => handleSuggestionClick('What are the details of the Compounded SORA Pricing Packages?')} 
                  className="p-3 border rounded-xl border-slate-200 hover:bg-slate-50 transition text-left shadow-sm hover:shadow"
                >
                  <span className="font-semibold text-slate-700 block mb-1">SORA Pricing</span>
                  <span className="text-slate-500 block truncate">What are the details of the Compounded SORA Pricing Packages?</span>
                </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6 pb-6">
            {messages.map((message: any) => (
              <div 
                key={message.id} 
                className={`flex w-full ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[85%] rounded-2xl px-5 py-4 shadow-sm ${
                    message.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-br-none' 
                      : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-bl-none'
                  }`}
                >
                  {message.role === 'user' ? (
                    <div className="whitespace-pre-wrap leading-relaxed">
                      {(message.parts?.map((p: any) => p.type === 'text' ? p.text : '').join('')) || message.content || ''}
                    </div>
                  ) : (
                    <div className="prose prose-sm md:prose-base max-w-none prose-slate prose-p:leading-relaxed prose-pre:bg-slate-800 prose-pre:text-slate-100 prose-a:text-indigo-600 prose-headings:text-slate-800 prose-strong:text-slate-800 table-auto prose-table:w-full prose-td:border prose-td:border-slate-300 prose-td:p-2 prose-th:border prose-th:border-slate-300 prose-th:bg-slate-200 prose-th:p-2">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {(message.parts?.map((p: any) => p.type === 'text' ? p.text : '').join('')) || message.content || ''}
                      </ReactMarkdown>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl rounded-bl-none px-6 py-5 shadow-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      <div className="fixed bottom-0 w-full border-t border-slate-200 py-4 px-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] backdrop-blur-md bg-white/80">
        <form onSubmit={onSubmit} className="max-w-4xl mx-auto flex items-center space-x-3">
          <input
            className="flex-1 border border-slate-300 rounded-full px-6 py-4 shadow-inner focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition text-slate-800 bg-white"
            value={input || ''}
            placeholder="Ask a question about the documents..."
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !(input || '').trim()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full p-4 shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[56px] min-h-[56px]"
          >
            <svg className="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </form>
        <div className="text-center mt-3">
          <span className="text-xs text-slate-500 font-medium">Powered by Gemini 1.5 Flash • Context: Private Documents Only</span>
        </div>
      </div>
    </div>
  );
}
