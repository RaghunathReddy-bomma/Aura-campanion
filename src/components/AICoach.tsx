import React, { useState, useEffect, useRef } from "react";
import { AICoachMessage, Task, Goal, Habit } from "../types";
import { Bot, Mic, Send, Volume2, VolumeX, Sparkles, RefreshCw, Flame, Check, HelpCircle } from "lucide-react";

interface AICoachProps {
  tasks: Task[];
  goals: Goal[];
  habits: Habit[];
  onAddTask: (task: Partial<Task>) => void;
  onAddGoal: (goal: Partial<Goal>) => void;
  onPrioritize: () => void;
}

export default function AICoach({
  tasks,
  goals,
  habits,
  onAddTask,
  onAddGoal,
  onPrioritize,
}: AICoachProps) {
  const [messages, setMessages] = useState<AICoachMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Hello! I'm your productivity companion. I've analyzed your daily schedule. Let me know if you want me to break down a big goal, prioritize your tasks for today, or help you beat procrastination!",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeakingEnabled, setIsSpeakingEnabled] = useState(true);
  const [isSpeakingActive, setIsSpeakingActive] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Speech Recognition Setup
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInput(transcript);
          handleSendMessage(transcript);
        }
      };

      rec.onerror = (err: any) => {
        console.error("Speech recognition error", err);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, []);

  // Text to Speech
  const speakText = (text: string) => {
    if (!isSpeakingEnabled) return;
    window.speechSynthesis.cancel(); // stop any current speaking

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Choose a high quality default voice if available
    const voices = window.speechSynthesis.getVoices();
    const premiumVoice = voices.find(v => v.name.includes("Google") || v.name.includes("Natural"));
    if (premiumVoice) {
      utterance.voice = premiumVoice;
    }

    utterance.onstart = () => setIsSpeakingActive(true);
    utterance.onend = () => setIsSpeakingActive(false);
    utterance.onerror = () => setIsSpeakingActive(false);

    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      window.speechSynthesis.cancel();
      setIsSpeakingActive(false);
      recognitionRef.current?.start();
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const messageText = textToSend || input;
    if (!messageText.trim()) return;

    if (!textToSend) {
      setInput("");
    }

    const userMsg: AICoachMessage = {
      id: Math.random().toString(),
      role: "user",
      text: messageText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const response = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map((m) => ({
            role: m.role,
            text: m.text,
          })),
          currentState: { tasks, goals, habits },
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with the AI Coach.");
      }

      const data = await response.json();
      const botMsg: AICoachMessage = {
        id: Math.random().toString(),
        role: "assistant",
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        suggestedActions: data.suggestedActions || [],
      };

      setMessages((prev) => [...prev, botMsg]);
      speakText(data.text);
    } catch (error: any) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          role: "assistant",
          text: `I'm sorry, I encountered an issue: ${error.message}. Please configure your GEMINI_API_KEY to start real conversation.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const executeAction = (action: any) => {
    if (action.type === "add_task") {
      onAddTask(action.payload);
    } else if (action.type === "add_goal") {
      onAddGoal(action.payload);
    } else if (action.type === "prioritize") {
      onPrioritize();
    }
    
    // Add confirmation message to chat
    setMessages((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        role: "assistant",
        text: `Executed plan: "${action.label}" successfully!`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      }
    ]);
  };

  return (
    <div className="flex flex-col h-full bg-zinc-900/40 rounded-2xl border border-zinc-800 overflow-hidden" id="ai-coach-section">
      {/* Header */}
      <div className="p-4 bg-zinc-950 border-b border-zinc-800/80 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-zinc-900 text-indigo-400 border border-zinc-800 rounded-xl relative">
            <Bot className="h-6 w-6 animate-pulse" />
            <span className="absolute bottom-1 right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-zinc-950"></span>
          </div>
          <div>
            <h3 className="font-semibold text-zinc-200 text-sm">Productivity Companion Coach</h3>
            <p className="text-xs text-zinc-500">Context Aware & Proactive</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSpeakingEnabled(!isSpeakingEnabled)}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isSpeakingEnabled ? "bg-indigo-500/15 text-indigo-300 border border-indigo-500/20" : "bg-zinc-900 text-zinc-500 border border-zinc-850"
            }`}
            title={isSpeakingEnabled ? "Mute Speech Output" : "Enable Speech Output"}
            id="toggle-speech-btn"
          >
            {isSpeakingEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[500px] min-h-[350px]">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} items-start gap-2.5`}
          >
            {m.role === "assistant" && (
              <div className="p-1.5 bg-zinc-900 text-indigo-400 border border-zinc-800 rounded-lg mt-1">
                <Bot className="h-4 w-4" />
              </div>
            )}
            <div className="max-w-[85%] flex flex-col gap-1">
              <div
                className={`p-3.5 rounded-2xl text-xs sm:text-sm ${
                  m.role === "user"
                    ? "bg-indigo-600 text-white rounded-tr-none shadow-md shadow-indigo-600/5"
                    : "bg-zinc-900/90 text-zinc-200 border border-zinc-800 rounded-tl-none shadow-sm"
                }`}
              >
                <p className="leading-relaxed">{m.text}</p>

                {/* Suggested actions inside assistant bubble */}
                {m.suggestedActions && m.suggestedActions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-zinc-800/85 flex flex-wrap gap-2">
                    {m.suggestedActions.map((act, idx) => (
                      <button
                        key={idx}
                        onClick={() => executeAction(act)}
                        className="px-2.5 py-1.5 bg-indigo-500/10 text-indigo-300 rounded-lg hover:bg-indigo-500/20 text-xs font-semibold flex items-center gap-1.5 transition-colors border border-indigo-500/20 cursor-pointer"
                        id={`action-${idx}`}
                      >
                        <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                        {act.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <span className={`text-[10px] text-zinc-500 ${m.role === "user" ? "text-right" : "text-left"}`}>
                {m.timestamp}
              </span>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start items-center gap-2.5">
            <div className="p-1.5 bg-zinc-900 text-indigo-400 border border-zinc-800 rounded-lg">
              <Bot className="h-4 w-4 animate-bounce" />
            </div>
            <div className="p-3 bg-zinc-900/90 border border-zinc-800 rounded-2xl rounded-tl-none shadow-sm text-xs sm:text-sm text-zinc-400 flex items-center gap-2">
              <RefreshCw className="h-3.5 w-3.5 animate-spin text-indigo-400" />
              Formulating productive breakdown...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Voice visualizer wave */}
      {(isSpeakingActive || isListening) && (
        <div className="px-4 py-2 bg-indigo-950/20 border-t border-b border-indigo-950/40 flex items-center justify-between">
          <span className="text-xs text-indigo-300 font-medium flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            {isListening ? "Listening carefully..." : "Assistant is speaking..."}
          </span>
          <div className="flex items-end gap-0.5 h-6">
            <div className="w-1 bg-indigo-500 animate-[pulse_1s_infinite_100ms] rounded h-3"></div>
            <div className="w-1 bg-indigo-500 animate-[pulse_0.8s_infinite_300ms] rounded h-5"></div>
            <div className="w-1 bg-indigo-600 animate-[pulse_1.2s_infinite_200ms] rounded h-4"></div>
            <div className="w-1 bg-indigo-600 animate-[pulse_0.7s_infinite_500ms] rounded h-6"></div>
            <div className="w-1 bg-indigo-500 animate-[pulse_1.1s_infinite_400ms] rounded h-2"></div>
          </div>
        </div>
      )}

      {/* Input panel */}
      <div className="p-3 bg-zinc-950 border-t border-zinc-800/80 flex items-center gap-2">
        <button
          onClick={toggleListening}
          className={`p-3 rounded-xl transition-all cursor-pointer ${
            isListening ? "bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-600/20" : "bg-zinc-900 text-zinc-400 border border-zinc-800 hover:text-zinc-200 hover:bg-zinc-850"
          }`}
          title={isListening ? "Stop Listening" : "Speak to Productivity Companion"}
          id="speech-recognition-btn"
        >
          <Mic className="h-5 w-5" />
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
          placeholder="Ask AI Coach to breakdown a goal or plan today..."
          className="flex-1 px-4 py-2.5 bg-zinc-900 border border-zinc-850 text-zinc-100 placeholder-zinc-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-sm transition-all"
          id="coach-input-field"
        />

        <button
          onClick={() => handleSendMessage()}
          disabled={!input.trim() || loading}
          className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 disabled:opacity-50 disabled:bg-zinc-900 disabled:text-zinc-600 transition-colors flex items-center justify-center cursor-pointer shadow-md shadow-indigo-600/10"
          id="send-msg-btn"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
