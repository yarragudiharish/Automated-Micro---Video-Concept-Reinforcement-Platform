import React, { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const ChatInterface = ({ experiment }) => {
  const [message, setMessage] = useState("");
  const [conversations, setConversations] = useState([[]]);
  const [activeConversation, setActiveConversation] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!message.trim()) return;

    // Add user message to active conversation
    const userMessage = { role: "user", content: message };
    const updatedConversations = [...conversations];
    updatedConversations[activeConversation] = [
      ...updatedConversations[activeConversation],
      userMessage,
    ];
    setConversations(updatedConversations);

    // Clear input immediately after sending
    setMessage("");

    setIsLoading(true);

    try {
      // Call the newly created backend endpoint to securely use the Gemini API key
      const response = await fetch("http://localhost:5000/api/chatbot/simulation-query", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage.content,
          experiment: experiment || "General Science",
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Error from API");
      }

      const aiResponseText = data.response || "No response received";

      const apiResponse = { role: "assistant", content: aiResponseText };
      updatedConversations[activeConversation] = [
        ...updatedConversations[activeConversation],
        apiResponse,
      ];
      setConversations(updatedConversations);
    } catch (error) {
      const errorMessage = {
        role: "system",
        content: `Error: ${error.message}`,
      };
      updatedConversations[activeConversation] = [
        ...updatedConversations[activeConversation],
        errorMessage,
      ];
      setConversations(updatedConversations);
    } finally {
      setIsLoading(false);
    }
  };

  const startNewConversation = () => {
    setConversations([...conversations, []]);
    setActiveConversation(conversations.length);
    setMessage("");
  };

  const switchConversation = (index) => {
    setActiveConversation(index);
    setMessage("");
  };

  const activeMessages = conversations[activeConversation] || [];

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeMessages]);

  return (
    <div className="flex flex-col h-[70vh] min-h-[500px] w-full max-w-5xl mx-auto bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden relative z-10">
      {/* Conversation Tabs Header */}
      <div className="flex items-center bg-gray-100 p-3 overflow-x-auto border-b border-gray-200 hide-scrollbar gap-2">
        {conversations.map((conv, index) => (
          <button
            key={index}
            onClick={() => switchConversation(index)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
              index === activeConversation
                ? "bg-white text-blue-700 shadow-sm border border-gray-200"
                : "bg-gray-200 text-gray-600 hover:bg-gray-300"
            }`}
          >
            Chat {index + 1} {conv.length > 0 ? <span className="ml-1 bg-blue-100 text-blue-800 py-0.5 px-2 rounded-full text-xs">{conv.length}</span> : ""}
          </button>
        ))}
        <button
          onClick={startNewConversation}
          className="ml-2 px-4 py-2 rounded-lg text-sm font-bold bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 transition flex items-center shrink-0"
        >
          + New Chat
        </button>
      </div>

      {/* Conversation Display Area */}
      <div className="flex-grow overflow-y-auto p-6 bg-white flex flex-col gap-4">
        {activeMessages.length === 0 ? (
          <div className="m-auto text-center flex flex-col items-center justify-center text-gray-400 h-full">
            <svg className="w-16 h-16 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
            <p className="text-lg font-medium">Ask a question to start the conversation!</p>
            <p className="text-sm mt-2">I can help with {experiment || 'any topic'}.</p>
          </div>
        ) : (
          activeMessages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-5 py-4 ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-br-none shadow-md"
                    : msg.role === "system"
                    ? "bg-red-50 text-red-700 border border-red-200 w-full text-center"
                    : "bg-gray-50 text-gray-800 border border-gray-200 rounded-bl-none shadow-sm prose prose-sm max-w-none"
                }`}
              >
                {msg.role === "assistant" ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.content}
                  </ReactMarkdown>
                ) : (
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                )}
              </div>
            </div>
          ))
        )}
        
        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-50 border border-gray-200 rounded-2xl rounded-bl-none px-5 py-4 shadow-sm flex items-center space-x-2">
              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Area */}
      <div className="p-4 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center bg-white rounded-full border border-gray-300 shadow-sm overflow-hidden focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-all">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="flex-grow p-4 bg-transparent outline-none text-gray-700"
            placeholder="Type your question about the experiment here..."
            disabled={isLoading}
            onKeyPress={(e) =>
              e.key === "Enter" &&
              !isLoading &&
              message.trim() &&
              handleSendMessage()
            }
          />
          <button
            onClick={handleSendMessage}
            disabled={isLoading || !message.trim()}
            className={`mr-2 p-3 rounded-full flex items-center justify-center transition-all ${
              isLoading || !message.trim()
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md transform hover:scale-105"
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
