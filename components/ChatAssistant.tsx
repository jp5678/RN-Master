
import React, { useState, useRef, useEffect } from 'react';
import { createNursingTutorChat } from '../geminiService';
import { GenerateContentResponse } from '@google/genai';

interface Source {
  title: string;
  uri: string;
}

interface MessagePart {
  text?: string;
  imageUrl?: string;
}

interface Message {
  role: 'user' | 'model';
  parts: MessagePart[];
  sources?: Source[];
}

const ChatAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      role: 'model', 
      parts: [{ text: '안녕하세요! 여러분의 합격을 돕는 AI Nursing Tutor입니다. 어려운 전공 개념이나 최신 의학 정보를 검색을 통해 정확하게 알려드릴게요. 무엇을 도와드릴까요?' }],
      sources: []
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatInstance = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!chatInstance.current) {
      chatInstance.current = createNursingTutorChat();
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', parts: [{ text: userMessage }] }]);
    setIsTyping(true);

    try {
      if (!chatInstance.current) {
        chatInstance.current = createNursingTutorChat();
      }

      const streamResponse = await chatInstance.current.sendMessageStream({ message: userMessage });
      
      let fullText = '';
      let sources: Source[] = [];
      let imageUrls: string[] = [];
      
      // Initialize model message
      setMessages(prev => [...prev, { role: 'model', parts: [], sources: [] }]);

      for await (const chunk of streamResponse) {
        const c = chunk as GenerateContentResponse;
        
        // Handle candidates and parts
        if (c.candidates?.[0]?.content?.parts) {
          c.candidates[0].content.parts.forEach((part: any) => {
            if (part.text) {
              fullText += part.text;
            }
            if (part.inlineData) {
              const url = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
              if (!imageUrls.includes(url)) imageUrls.push(url);
            }
          });
        }

        // Handle grounding
        const groundingChunks = c.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (groundingChunks) {
          groundingChunks.forEach((gc: any) => {
            if (gc.web && gc.web.uri) {
              const exists = sources.some(s => s.uri === gc.web.uri);
              if (!exists) {
                sources.push({
                  title: gc.web.title || '출처 링크',
                  uri: gc.web.uri
                });
              }
            }
          });
        }

        setMessages(prev => {
          const rest = prev.slice(0, -1);
          const parts: MessagePart[] = [];
          if (fullText) parts.push({ text: fullText });
          imageUrls.forEach(url => parts.push({ imageUrl: url }));
          
          return [...rest, { 
            role: 'model', 
            parts, 
            sources: [...sources] 
          }];
        });
      }
    } catch (error: any) {
      console.error('Chat error:', error);
      let errorMsg = '죄송합니다. 요청을 처리하는 중에 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.';
      
      // Safety/Policy error handling
      if (error.message?.toLowerCase().includes('safety') || error.message?.toLowerCase().includes('finish_reason')) {
        errorMsg = '죄송합니다. 해당 질문은 안전 정책에 의해 답변이 제한되었습니다. 의학적/학술적 관점의 다른 키워드로 질문해 주세요.';
      }

      setMessages(prev => [...prev, { role: 'model', parts: [{ text: errorMsg }] }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end">
      {isOpen && (
        <div className="mb-4 w-[350px] sm:w-[400px] h-[600px] bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden animate-slideDown">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-blue-700 p-4 flex items-center justify-between text-white">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                <i className="fas fa-graduation-cap"></i>
              </div>
              <div>
                <h3 className="text-sm font-black">AI Nursing Tutor</h3>
                <p className="text-[10px] text-indigo-100 opacity-80">Powered by Gemini Search Grounding</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-white/10 p-2 rounded-lg transition-colors">
              <i className="fas fa-times"></i>
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-grow overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div className={`p-3 rounded-2xl text-sm font-medium shadow-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600 text-white rounded-tr-none' 
                      : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                  }`}>
                    {msg.parts.map((part, pIdx) => (
                      <div key={pIdx}>
                        {part.text && <div className="whitespace-pre-wrap">{part.text}</div>}
                        {part.imageUrl && (
                          <div className="mt-3 rounded-xl overflow-hidden border border-slate-100 shadow-inner">
                            <img src={part.imageUrl} alt="Visual Aid" className="w-full h-auto" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  {/* Sources UI */}
                  {msg.role === 'model' && msg.sources && msg.sources.length > 0 && (
                    <div className="mt-2 w-full flex flex-wrap gap-1.5 px-1">
                      <div className="w-full text-[10px] font-bold text-slate-400 mb-0.5 uppercase tracking-tighter flex items-center gap-1">
                        <i className="fas fa-link text-[8px]"></i> 참고 출처
                      </div>
                      {msg.sources.map((source, sIdx) => (
                        <a 
                          key={sIdx}
                          href={source.uri}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-white border border-slate-100 text-[10px] text-indigo-600 px-2 py-0.5 rounded-md hover:bg-indigo-50 transition-colors shadow-sm max-w-[150px] truncate"
                        >
                          {source.title}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
               <div className="flex justify-start">
                 <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm">
                   <div className="flex gap-1">
                     <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce"></div>
                     <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                     <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                   </div>
                 </div>
               </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="질문을 입력하세요..."
              className="flex-grow px-4 py-2 bg-slate-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
            <button 
              type="submit" 
              disabled={isTyping || !input.trim()}
              className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center disabled:opacity-50 hover:bg-indigo-700 transition-all shadow-md active:scale-95"
            >
              <i className="fas fa-paper-plane text-sm"></i>
            </button>
          </form>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={toggleChat}
        className={`w-14 h-14 rounded-2xl shadow-2xl flex items-center justify-center text-white transition-all transform active:scale-90 ${
          isOpen ? 'bg-slate-800 rotate-90' : 'bg-indigo-600 hover:bg-indigo-700'
        }`}
      >
        <i className={`fas ${isOpen ? 'fa-times' : 'fa-comment-dots'} text-xl`}></i>
        {!isOpen && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-4 w-4 bg-indigo-500 border-2 border-white"></span>
          </span>
        )}
      </button>
    </div>
  );
};

export default ChatAssistant;
