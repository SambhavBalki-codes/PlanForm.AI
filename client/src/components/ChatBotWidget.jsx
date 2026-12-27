import ReactMarkdown from "react-markdown";
import { useEffect, useState } from "react";
import { chatWithAssistant } from "../services/api";

function ChatbotWidget({ aiExplanation, recommendations, parsedLayout }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const firstMessage =
      "Hello! I am your structural assistant. Ask me about materials, tradeoffs, or calculations for this plan.";

    setMessages([{ sender: "bot", text: firstMessage }]);
  }, [aiExplanation, parsedLayout, recommendations]);

  const toggleChat = () => {
    setIsOpen(!isOpen);
  };

  const handleSend = async () => {
    const userText = input.trim();
    if (!userText || isLoading) return;

    const nextMessages = [...messages, { sender: "user", text: userText }];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    const compactHistory = nextMessages.slice(-6).map((msg) => ({
      sender: msg.sender,
      text: typeof msg.text === "string" ? msg.text.slice(0, 500) : "",
    }));

    try {
      const data = await chatWithAssistant({
        message: userText,
        aiExplanation,
        recommendations,
        parsedLayout,
        chatHistory: compactHistory,
      });

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: data?.reply || "I could not generate a response right now.",
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: error.response?.data?.message || "Unable to connect to AI service right now. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* FLOATING BUTTON */}

      <button
        onClick={toggleChat}
        className="
          fixed
          bottom-4
          right-3
          z-50
          bg-indigo-600
          hover:bg-indigo-700
          text-white
          h-12
          w-12
          rounded-full
          shadow-lg
          flex
          items-center
          justify-center
          text-xl
          transition
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-cyan-300
          sm:bottom-6
          sm:right-6
          sm:h-14
          sm:w-14
        "
      >
        💬
      </button>

      {/* CHAT WINDOW */}

      {isOpen && (
        <div
          className="
            fixed
            bottom-16
            left-3
            right-3
            h-[65dvh]
            min-h-[240px]
            max-h-[calc(100dvh-5rem)]
            sm:bottom-24
            sm:min-h-[320px]
            sm:left-auto
            sm:right-6
            sm:h-[520px]
            sm:w-96
            bg-[#0E1117]
            border border-[#1E2330]
            rounded-xl
            shadow-2xl
            flex
            flex-col
            z-50
          "
        >
          {/* HEADER */}

          <div
            className="
              bg-indigo-600
              text-white
              px-4
              py-3
              rounded-t-xl
              flex
              justify-between
              items-center
            "
          >
            <span className="font-semibold">Model Assistant</span>

            <button
              onClick={toggleChat}
              className="text-white hover:text-gray-200"
            >
              ✕
            </button>
          </div>

          {/* MESSAGES */}

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`
                    px-3
                    py-2
                    rounded-lg
                    max-w-[90%]
                    text-sm
                    ${
                      msg.sender === "user"
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-700 text-gray-100"
                    }
                  `}
                >
                  <div className="[&_p]:mb-2 [&_ul]:list-disc [&_ul]:pl-4 [&_ul]:mb-2 [&_ol]:list-decimal [&_ol]:pl-4"><ReactMarkdown>{msg.text}</ReactMarkdown></div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="px-3 py-2 rounded-lg max-w-[90%] text-sm bg-gray-700 text-gray-100">
                  Thinking...
                </div>
              </div>
            )}
          </div>

          {/* INPUT */}

          <div className="p-3 border-t border-[#1E2330] flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about materials or calculations..."
              disabled={isLoading}
              className="
                min-w-0
                flex-1
                bg-[#151820]
                border border-[#1E2330]
                rounded-lg
                px-2
                py-2
                text-sm
                focus:outline-none
                focus:ring-2
                focus:ring-indigo-400
                sm:px-3
              "
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSend();
                }
              }}
            />

            <button
              onClick={handleSend}
              disabled={isLoading}
              className="
                bg-indigo-600
                hover:bg-indigo-700
                text-white
                px-3
                py-2
                rounded-lg
                text-sm
                disabled:opacity-60
                sm:px-4
              "
            >
              {isLoading ? "..." : "Send"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default ChatbotWidget;
