import { useState, useRef, useEffect } from "react";
import api from "../services/api";

export default function AIRecommendations() {
  const [messages, setMessages] = useState([
    { text: "Hello! ✨ I am the AppVerse AI. Describe your workflow, hobbies, or what you are trying to achieve, and I will recommend the perfect apps for you.", isBot: true }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  // Auto-scroll to the bottom of the chat as new messages arrive
  const messagesEndRef = useRef(null);
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => scrollToBottom(), [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input;
    setInput(""); // Clear input box immediately for good UX
    
    // 1. Add user message to the screen
    setMessages(prev => [...prev, { text: userText, isBot: false }]);
    setIsTyping(true);

    try {
      // 2. Send message to your Spring Boot AiController -> GeminiFactory
      const response = await api.post("/ai/chat", { message: userText });
      
      // 3. Display Gemini's response
      setMessages(prev => [...prev, { text: response.data.reply, isBot: true }]);
    } catch (err) {
      console.error("AI connection failed", err);
      setMessages(prev => [...prev, { text: "⚠️ Error connecting to the AppVerse AI Engine. Please check your backend connection.", isBot: true }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-slate-50 dark:bg-slate-950 py-10 px-4 relative overflow-hidden transition-colors duration-300">
      
      {/* Ambient Background Glows */}
      <div className="absolute top-10 left-10 w-96 h-96 bg-indigo-400/20 dark:bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-400/20 dark:bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Header Section */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 tracking-tight mb-2">
            AppVerse AI Engine
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Powered by Google Gemini. Discover your next favorite application.
          </p>
        </div>

        {/* --- CHAT WINDOW --- */}
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl shadow-indigo-900/5 flex flex-col h-[600px] overflow-hidden transition-colors duration-300">
          
          {/* Chat History Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.isBot ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-6 py-4 text-sm sm:text-base font-medium leading-relaxed shadow-sm transition-colors duration-300 ${
                  msg.isBot 
                    ? "bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-bl-none" 
                    : "bg-indigo-600 text-white rounded-br-none shadow-md"
                }`}>
                  {/* whitespace-pre-wrap ensures Gemini's bullet points and line breaks display correctly */}
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            ))}
            
            {/* Animated Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl rounded-bl-none px-5 py-4 shadow-sm flex items-center space-x-2 transition-colors duration-300">
                  <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
                  <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 transition-colors duration-300">
            <form onSubmit={handleSendMessage} className="relative flex items-center">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isTyping}
                placeholder="e.g., I need a tool to manage my personal finances..."
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-2xl pl-6 pr-36 py-4 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 dark:focus:ring-indigo-500/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium transition-all shadow-sm"
              />
              <button
                type="submit"
                disabled={isTyping || !input.trim()}
                className="absolute right-2 top-2 bottom-2 bg-slate-900 dark:bg-indigo-600 text-white px-6 rounded-xl font-bold hover:bg-indigo-600 dark:hover:bg-indigo-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-md flex items-center gap-2 text-sm"
              >
                Ask AI ✨
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}