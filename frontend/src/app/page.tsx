
"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import {
  Send,
  Plus,
  Menu,
  Bot,
  User,
  Loader2,
  Sparkles,
  MessageSquare,
} from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const newChat = () => {
    setMessages([]);
    setInput("");
    setSidebarOpen(false);
  };

  const sendMessage = async (e?: FormEvent) => {
    e?.preventDefault();

    const text = input.trim();

    if (!text || loading) return;

    const updatedMessages: Message[] = [
      ...messages,
      { role: "user", content: text },
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      // Send the complete conversation to Qwen.
      const prompt = updatedMessages
        .map((message) => {
          const role =
            message.role === "user" ? "User" : "Assistant";

          return `${role}: ${message.content}`;
        })
        .join("\n\n") + "\n\nAssistant:";

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Request failed");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response,
        },
      ]);

    } catch (error) {
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex h-dvh bg-[#0b0d12] text-white overflow-hidden">

      {/* Sidebar */}

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-72 bg-[#11141b] border-r border-white/10 p-4 flex flex-col transition-transform duration-300 md:relative md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-cyan-400/10 flex items-center justify-center">
            <Sparkles className="text-cyan-400" />
          </div>

          <div>
            <h1 className="font-bold text-lg">Whirlpool AI</h1>
            <p className="text-xs text-gray-500">Powered by Qwen</p>
          </div>
        </div>

        <button
          onClick={newChat}
          className="flex items-center gap-3 w-full rounded-xl border border-white/10 p-3 hover:bg-white/5 transition"
        >
          <Plus size={19} />
          <span>New chat</span>
        </button>

        <div className="mt-8 text-xs text-gray-500 uppercase tracking-wider">
          Conversations
        </div>

        <div className="mt-4 flex-1 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <MessageSquare size={16} />
            <span>No saved conversations</span>
          </div>
        </div>

        <div className="border-t border-white/10 pt-4">
          <p className="text-sm text-gray-400">Qwen3.5-2B</p>
          <p className="text-xs text-gray-600 mt-1">
            Hugging Face ZeroGPU
          </p>
        </div>
      </aside>

      {/* Main chat */}

      <section className="flex flex-col flex-1 min-w-0">

        {/* Header */}

        <header className="h-16 border-b border-white/10 flex items-center justify-between px-4 md:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="md:hidden text-gray-400"
            >
              <Menu />
            </button>

            <span className="font-semibold">New conversation</span>
          </div>

          <div className="text-xs text-cyan-400 border border-cyan-400/20 bg-cyan-400/5 rounded-full px-3 py-1.5">
            Qwen3.5-2B
          </div>
        </header>

        {/* Messages */}

        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-8">

          {messages.length === 0 ? (
            <div className="min-h-full flex flex-col items-center justify-center text-center">

              <div className="w-16 h-16 rounded-2xl bg-cyan-400/10 flex items-center justify-center mb-6">
                <Bot size={34} className="text-cyan-400" />
              </div>

              <h2 className="text-2xl md:text-3xl font-bold">
                What can I help you with?
              </h2>

              <p className="text-gray-500 mt-3 max-w-md text-sm">
                Ask questions, explore ideas, write code
                or learn something new.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-10 max-w-xl w-full">

                {[
                  "Explain how neural networks work",
                  "Write a Python program to sort a list",
                  "Tell me something interesting about India",
                  "Explain the difference between AI and ML",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                    className="text-left text-sm text-gray-400 border border-white/10 rounded-xl p-4 hover:border-cyan-400/40 hover:bg-cyan-400/5 transition"
                  >
                    {suggestion}
                  </button>
                ))}

              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-8">

              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-4 ${
                    message.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >

                  {message.role === "assistant" && (
                    <div className="w-9 h-9 shrink-0 rounded-xl bg-cyan-400/10 flex items-center justify-center">
                      <Bot size={20} className="text-cyan-400" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl px-5 py-3 text-sm leading-7 ${
                      message.role === "user"
                        ? "bg-[#202631] text-gray-100"
                        : "text-gray-200"
                    }`}
                  >
                    {message.role === "assistant" ? (
                      <div className="prose prose-invert prose-sm max-w-none prose-pre:bg-[#151923] prose-pre:border prose-pre:border-white/10">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {message.content}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">
                        {message.content}
                      </p>
                    )}
                  </div>

                  {message.role === "user" && (
                    <div className="w-9 h-9 shrink-0 rounded-xl bg-white/10 flex items-center justify-center">
                      <User size={19} />
                    </div>
                  )}

                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-3 text-cyan-400 text-sm">
                  <Loader2 className="animate-spin" size={19} />
                  Qwen is thinking...
                </div>
              )}

              <div ref={bottomRef} />

            </div>
          )}
        </div>

        {/* Input */}

        <div className="px-4 md:px-8 pb-5 pt-2">
          <form
            onSubmit={sendMessage}
            className="max-w-3xl mx-auto rounded-2xl border border-white/10 bg-[#151923] p-3 focus-within:border-cyan-400/40 transition"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Message Whirlpool AI..."
              rows={2}
              className="w-full bg-transparent resize-none outline-none text-sm text-white placeholder:text-gray-600 p-2"
            />

            <div className="flex justify-between items-center px-2 pt-2">
              <span className="text-xs text-gray-600">
                Shift + Enter for new line
              </span>

              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="w-10 h-10 rounded-xl bg-cyan-400 text-black flex items-center justify-center hover:bg-cyan-300 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <Send size={18} />
              </button>
            </div>
          </form>

          <p className="text-center text-xs text-gray-600 mt-3">
            AI can make mistakes. Verify important information.
          </p>
        </div>

      </section>

      {/* Mobile overlay */}

      {sidebarOpen && (
        <button
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-20 md:hidden"
        />
      )}

    </main>
  );
}
