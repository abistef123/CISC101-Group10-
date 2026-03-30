import { useState, useRef, useEffect } from 'react';
import { Send, BookOpen, Atom, Calculator, FlaskConical, ChevronRight, User, Bot, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { createChat } from './services/geminiService';
import { cn } from './lib/utils';

interface Message {
  role: 'user' | 'model';
  text: string;
}

const TOPICS = [
  { name: 'Chemistry', icon: FlaskConical, sub: ['Redox Titrations', 'Kinetics', 'Thermodynamics', 'Enthalpy'] },
  { name: 'Physics', icon: Atom, sub: ['Coulomb\'s Law', 'Magnetic Fields', 'Mechanics', 'Optics'] },
  { name: 'Math', icon: Calculator, sub: ['Multivariable Calc', 'Limits', 'Derivatives', 'Integrals'] },
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chat, setChat] = useState<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setChat(createChat());
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || !chat) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await chat.sendMessage({ message: userMessage });
      setMessages(prev => [...prev, { role: 'model', text: response.text || 'I am processing that...' }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error. Let\'s try rephrasing that.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[var(--color-bg)] text-[var(--color-ink)] overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-72 border-r border-[var(--color-line)] flex flex-col bg-black/5">
        <div className="p-6 border-bottom border-[var(--color-line)]">
          <h1 className="font-serif italic text-2xl tracking-tight">STEM Peer Tutor</h1>
          <p className="text-[10px] uppercase tracking-widest opacity-50 mt-1 font-mono">Socratic Guidance System v1.0</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-8">
          {TOPICS.map((topic) => (
            <div key={topic.name} className="space-y-2">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider opacity-60 font-mono">
                <topic.icon size={14} />
                <span>{topic.name}</span>
              </div>
              <ul className="space-y-1">
                {topic.sub.map((sub) => (
                  <li key={sub}>
                    <button 
                      onClick={() => setInput(prev => `${prev} Tell me about ${sub}`.trim())}
                      className="w-full text-left px-2 py-1 text-sm hover:bg-black/10 rounded transition-colors flex items-center justify-between group"
                    >
                      <span className="truncate">{sub}</span>
                      <ChevronRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-[var(--color-line)] bg-black/5">
          <div className="flex items-center gap-3 p-3 rounded-lg border border-[var(--color-line)] bg-[var(--color-bg)]">
            <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center text-white">
              <User size={16} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium truncate">First Year Student</p>
              <p className="text-[10px] opacity-50 truncate">STEM Major</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-16 border-b border-[var(--color-line)] flex items-center justify-between px-8 bg-[var(--color-bg)] z-10">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--color-line)] text-[10px] font-mono uppercase tracking-tighter">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Tutor Online
            </div>
            <div className="h-4 w-[1px] bg-[var(--color-line)] opacity-20" />
            <div className="text-[11px] font-serif italic opacity-70">
              "The only true wisdom is in knowing you know nothing."
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-black/5 rounded-full transition-colors">
              <BookOpen size={18} />
            </button>
          </div>
        </header>

        {/* Messages */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-8 space-y-8 scroll-smooth"
        >
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-6">
              <div className="w-16 h-16 rounded-2xl border-2 border-[var(--color-line)] flex items-center justify-center bg-white shadow-[4px_4px_0px_var(--color-line)]">
                <Sparkles size={32} />
              </div>
              <div className="space-y-2">
                <h2 className="font-serif italic text-3xl">Welcome, Peer.</h2>
                <p className="text-sm opacity-60 leading-relaxed">
                  I'm your Socratic STEM guide. I won't give you the answers, but I'll help you find them through logic, analogies, and conceptual breakdowns. What are we exploring today?
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 w-full">
                <button 
                  onClick={() => setInput("How do I approach a Redox Titration problem?")}
                  className="p-3 text-xs border border-[var(--color-line)] rounded hover:bg-black/5 transition-colors text-left"
                >
                  Redox Titration help →
                </button>
                <button 
                  onClick={() => setInput("Can you explain Multivariable Calculus limits?")}
                  className="p-3 text-xs border border-[var(--color-line)] rounded hover:bg-black/5 transition-colors text-left"
                >
                  Calc Limits help →
                </button>
              </div>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex gap-4 max-w-3xl",
                    msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-lg border border-[var(--color-line)] flex items-center justify-center shrink-0",
                    msg.role === 'user' ? "bg-white" : "bg-black text-white"
                  )}>
                    {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                  </div>
                  <div className={cn(
                    "space-y-1",
                    msg.role === 'user' ? "text-right" : ""
                  )}>
                    <div className="text-[10px] font-mono uppercase opacity-40 tracking-widest">
                      {msg.role === 'user' ? 'Student' : 'Socratic Peer'}
                    </div>
                    <div className={cn(
                      "p-5 rounded-2xl border border-[var(--color-line)] text-sm leading-relaxed",
                      msg.role === 'user' ? "bg-white shadow-[4px_4px_0px_var(--color-line)]" : "bg-black/5"
                    )}>
                      <div className="markdown-body">
                        <ReactMarkdown 
                          remarkPlugins={[remarkMath]} 
                          rehypePlugins={[rehypeKatex]}
                        >
                          {msg.text}
                        </ReactMarkdown>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
          {isLoading && (
            <div className="flex gap-4 max-w-3xl">
              <div className="w-10 h-10 rounded-lg border border-[var(--color-line)] flex items-center justify-center shrink-0 bg-black text-white">
                <Bot size={20} />
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-mono uppercase opacity-40 tracking-widest">Socratic Peer</div>
                <div className="p-5 rounded-2xl border border-[var(--color-line)] bg-black/5 flex gap-1">
                  <span className="w-1.5 h-1.5 bg-black/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-black/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 bg-black/40 rounded-full animate-bounce" />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-8 bg-[var(--color-bg)]">
          <div className="max-w-4xl mx-auto relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask about a concept, analogy, or problem breakdown..."
              className="w-full bg-white border-2 border-[var(--color-line)] rounded-2xl p-4 pr-16 text-sm focus:outline-none focus:ring-2 focus:ring-black/5 shadow-[6px_6px_0px_var(--color-line)] min-h-[100px] resize-none"
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="absolute right-4 bottom-4 p-3 bg-black text-white rounded-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
            >
              <Send size={20} />
            </button>
          </div>
          <div className="mt-4 text-center">
            <p className="text-[10px] opacity-40 uppercase tracking-widest font-mono">
              Remember: I guide, you solve. No direct answers provided.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
