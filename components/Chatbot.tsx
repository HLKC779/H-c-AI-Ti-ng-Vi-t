
// components/Chatbot.tsx
import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { sendChatMessage } from '../services/geminiService';
import { ChatMessage } from '../types';

interface ChatbotProps {
  onClose: () => void;
}

// A minimal interface for the Web Speech API's SpeechRecognition to ensure
// TypeScript compatibility, as it might not be in the default DOM library.
interface SpeechRecognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: any) => void) | null;
  onresult: ((event: any) => void) | null;
  abort(): void;
  stop(): void;
  start(): void;
}

// Feature detection for the Speech Recognition API, including vendor prefixes.
const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

const Chatbot: React.FC<ChatbotProps> = ({ onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'initial-message',
      role: 'model',
      text: 'Xin chào! Tôi là trợ lý AI của bạn. Bạn có câu hỏi nào về Trí tuệ Nhân tạo không? Bạn cũng có thể dùng microphone để nói.',
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const messagesEndRef = useRef<null | HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Set up the Speech Recognition instance on component mount.
  useEffect(() => {
    if (!SpeechRecognitionAPI) {
      console.warn("Speech Recognition API is not supported in this browser.");
      return;
    }

    const recognition: SpeechRecognition = new SpeechRecognitionAPI();
    recognition.lang = 'vi-VN';
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
       if (event.error === 'not-allowed') {
        console.error("Microphone permission was denied. Please allow microphone access in your browser settings to use voice input.");
      }
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0])
        .map(result => result.transcript)
        .join('');
      setInputValue(prev => (prev ? prev + ' ' : '') + transcript);
    };

    recognitionRef.current = recognition;

    // Clean up the recognition instance when the component unmounts.
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const handleToggleListening = () => {
    if (isLoading || !recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;
    
    // Stop listening if it's active when the user submits the form.
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: inputValue.trim(),
    };

    const typingIndicator: ChatMessage = {
      id: `model-typing-${Date.now()}`,
      role: 'model',
      text: '',
      isTyping: true,
    };

    setMessages(prev => [...prev, userMessage, typingIndicator]);
    setInputValue('');
    setIsLoading(true);

    try {
      const responseText = await sendChatMessage(userMessage.text);
      const modelMessage: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: responseText,
      };
      setMessages(prev => [...prev.slice(0, -1), modelMessage]);
    } catch (error) {
      console.error(error);
      const errorMessage: ChatMessage = {
        id: `model-error-${Date.now()}`,
        role: 'model',
        text: 'Rất tiếc, đã có lỗi xảy ra. Vui lòng thử lại sau.',
      };
      setMessages(prev => [...prev.slice(0, -1), errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-50 w-[90vw] max-w-md h-[70vh] max-h-[600px] bg-white/80 backdrop-blur-lg border border-slate-200/50 rounded-2xl shadow-2xl flex flex-col transition-all duration-300 ease-in-out transform-gpu animate-slide-in">
      {/* Header */}
      <header className="flex items-center justify-between p-4 border-b border-slate-200/80 bg-slate-800 text-white rounded-t-2xl flex-shrink-0">
        <h3 className="text-xl font-bold">Trợ lý AI</h3>
        <button onClick={onClose} aria-label="Đóng Trợ lý AI" className="p-1 rounded-full hover:bg-slate-700 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto bg-transparent">
        <div className="space-y-4">
          {messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-xs md:max-w-sm px-4 py-2 rounded-2xl shadow-md ${
                  msg.role === 'user' ? 'bg-teal-600 text-white rounded-br-none' : 'bg-white text-slate-800 rounded-bl-none'
                }`}
              >
                {msg.isTyping ? (
                  <div className="flex items-center space-x-1 p-1">
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:0.0s]"></span>
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:0.2s]"></span>
                    <span className="w-2 h-2 bg-slate-400 rounded-full animate-pulse [animation-delay:0.4s]"></span>
                  </div>
                ) : (
                  <div className="markdown-content">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Form */}
      <footer className="p-4 border-t border-slate-200/80 bg-white/50 flex-shrink-0">
        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          <input
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            placeholder={isListening ? 'Đang nghe...' : 'Nhập câu hỏi của bạn...'}
            className="flex-1 px-4 py-2 border border-slate-300 rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white"
            disabled={isLoading}
            aria-label="Nhập câu hỏi cho Trợ lý AI"
          />
          {SpeechRecognitionAPI && (
            <button
              type="button"
              onClick={handleToggleListening}
              disabled={isLoading}
              className={`p-3 rounded-full transition-colors duration-200 ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
              }`}
              aria-label={isListening ? 'Dừng ghi âm' : 'Bắt đầu ghi âm'}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-14 0m7 10v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v3a3 3 0 01-3 3z" />
              </svg>
            </button>
          )}
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="bg-teal-600 text-white rounded-full p-3 disabled:bg-teal-300 disabled:cursor-not-allowed hover:bg-teal-700 transition-colors"
            aria-label="Gửi tin nhắn"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 transform rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </footer>
      <style>{`
        .markdown-content p { margin: 0; font-size: 0.95rem; }
        .markdown-content ul, .markdown-content ol { padding-left: 1.5rem; margin-top: 0.5rem; margin-bottom: 0.5rem; }
        @keyframes slide-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-in { animation: slide-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default Chatbot;
