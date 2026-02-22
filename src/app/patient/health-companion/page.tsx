'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Heart, Lightbulb, BookOpen, Loader2, Video, ArrowUpRight, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePatientData } from '@/hooks/usePatientData';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function HealthCompanionPage() {
  const { patient, loading: patientLoading } = usePatientData();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm your Health Companion, here to help you understand medical terms, provide health tips, and support your wellness journey. How can I assist you today? 😊",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [dailyTip, setDailyTip] = useState<string>('');
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    if (messagesContainerRef.current) {
      const { scrollHeight, clientHeight } = messagesContainerRef.current;
      messagesContainerRef.current.scrollTo({
        top: scrollHeight - clientHeight,
        behavior
      });
    }
  };

  useEffect(() => {
    // Only scroll if we have more than the initial message
    if (messages.length > 1) {
      scrollToBottom();
    }
  }, [messages]);

  useEffect(() => {
    fetchDailyTip();
  }, []);

  const fetchDailyTip = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/health-companion/daily-tip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      }).catch(() => null);

      if (!response) {
        setDailyTip('Stay hydrated! Aim for 8 glasses of water throughout the day. 💧');
        return;
      }

      const data = await response.json();
      if (data.success) {
        setDailyTip(data.tip);
      }
    } catch (error) {
      setDailyTip('Stay hydrated! Aim for 8 glasses of water throughout the day. 💧');
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages((prev: Message[]) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/health-companion/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patient_id: patient?.id || 'patient_123',
          message: input
        })
      }).catch(() => null);

      if (!response) {
        throw new Error('Backend connection failed');
      }

      const data = await response.json();

      if (data.success) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: data.message,
          timestamp: new Date()
        };
        setMessages((prev: Message[]) => [...prev, assistantMessage]);
      } else {
        throw new Error(data.error || 'Failed to get response');
      }
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm having trouble connecting to my medical database right now. Please make sure the backend services are running and try again.",
        timestamp: new Date()
      };
      setMessages((prev: Message[]) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickActions = [
    { icon: <BookOpen size={16} />, label: 'Explain a term', prompt: 'Can you explain what hypertension means?' },
    { icon: <Lightbulb size={16} />, label: 'Health tip', prompt: 'Give me a health tip for today' },
    { icon: <Heart size={16} />, label: 'Medication help', prompt: 'How should I take my medications?' },
    { icon: <Bell size={16} />, label: 'Medication reminders', prompt: 'Can you give me reminders for my current medications?' }
  ];

  return (
    <div className="h-full bg-gradient-to-br from-emerald-50 via-white to-teal-50 relative overflow-hidden flex flex-col">
      {/* Abstract Backgrounds */}
      <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-teal-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-h-0 relative z-10 overflow-hidden">

        {/* Header Section - Modern Floated Style */}
        <div className="pt-10 md:pt-10 p-6 lg:px-10 bg-white/80 backdrop-blur-md border-b border-slate-200 shrink-0 z-20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <Sparkles className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900">Health Companion</h1>
              <p className="text-sm text-slate-500 font-medium tracking-tight">Your personal clinical assistant</p>
            </div>
          </div>
        </div>

        {/* Messages Scrolling Area */}
        <div
          ref={messagesContainerRef}
          className="flex-1 overflow-y-auto p-6 space-y-4"
        >
          {/* AI VIDEO CALL ENTRY POINT (Moved here to be scrollable) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 bg-gradient-to-r from-emerald-600 to-teal-700 p-6 rounded-3xl text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden group border border-emerald-400/20"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-700">
              <Video size={80} />
            </div>
            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-md border border-white/20">
                  <Video size={24} className="text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-black tracking-tight uppercase">AI Video Call</h2>
                  <p className="text-emerald-50/80 text-xs font-bold leading-tight uppercase tracking-wider">Start autonomous medical intake</p>
                </div>
              </div>
              <Link
                href={`/patient/teleconsultation/${patient?.id || 'qa8nYqfXbUdWfteq7qJxiljP4u72'}`}
                className="px-6 py-3 bg-white text-emerald-800 rounded-xl font-black hover:bg-emerald-50 transition-all shadow-lg shadow-black/10 active:scale-95 flex items-center gap-2 whitespace-nowrap text-sm"
              >
                Start Now <ArrowUpRight size={16} />
              </Link>
            </div>
          </motion.div>
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-4 rounded-2xl ${message.role === 'user'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-white border border-slate-200 text-slate-800 shadow-sm'
                    }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                  <p suppressHydrationWarning className={`text-xs mt-2 ${message.role === 'user' ? 'text-emerald-100' : 'text-slate-400'}`}>
                    {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm">
                <div className="flex items-center gap-2 text-slate-500">
                  <Loader2 className="animate-spin" size={16} />
                  <span className="text-sm font-medium">Analyzing health data...</span>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Input & Quick Actions (STICKY BOTTOM) */}
        <div className="p-6 lg:px-10 py-4 bg-white/95 backdrop-blur-md border-t border-slate-200 shrink-0">
          <div className="max-w-5xl mx-auto">
            {/* Quick Actions */}
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2 scrollbar-hide">
              {quickActions.map((action, idx) => (
                <button
                  key={idx}
                  onClick={() => setInput(action.prompt)}
                  className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 border border-slate-200 rounded-xl text-xs font-bold font-sans text-slate-600 transition-all whitespace-nowrap shadow-sm"
                >
                  {action.icon}
                  {action.label}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <div className="flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask me anything about your health or symptoms..."
                className="flex-1 px-5 py-4 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm font-medium transition-all shadow-inner"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="px-6 py-4 bg-emerald-600 text-white rounded-2xl font-bold hover:bg-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-emerald-600/20 active:scale-95"
              >
                <Send size={18} />
                <span className="hidden sm:inline font-sans">Send</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
