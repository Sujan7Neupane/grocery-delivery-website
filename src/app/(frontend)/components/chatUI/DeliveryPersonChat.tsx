"use client";

import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import axios from "axios";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { getSocket } from "../../../../lib/socket";
import { formatDateLabel, formatTime } from "../../../../lib/formatDateTime";

interface DeliveryChatProps {
  orderId: string;
  deliveryPersonId: string;
}

interface ChatMessage {
  _id?: string;
  roomId: string;
  text: string;
  senderId: string;
  time: string;
}

const aiSuggestions = [
  "How do I accept a delivery?",
  "How do I update my location?",
  "What if the customer is unavailable?",
  "How do I complete a delivery?",
];

const DeliveryPersonChat = ({
  orderId,
  deliveryPersonId,
}: DeliveryChatProps) => {
  const [customerMessages, setCustomerMessages] = useState<ChatMessage[]>([]);
  const [aiMessages, setAiMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [chatMode, setChatMode] = useState<"CUSTOMER" | "AI">("CUSTOMER");
  const [loading, setLoading] = useState(false);

  const messages = chatMode === "AI" ? aiMessages : customerMessages;

  useEffect(() => {
    const socket = getSocket();
    socket.emit("chat-connection", orderId);

    const onMessage = (message: ChatMessage) => {
      setCustomerMessages((prev) => [...prev, message]);
    };

    socket.on("send-message", onMessage);
    return () => {
      socket.off("send-message", onMessage);
    };
  }, [orderId]);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await axios.post("/api/chat/get-messages", {
          roomId: orderId,
        });
        setCustomerMessages(response.data);
      } catch (error) {
        console.log(error);
      }
    };
    fetchMessages();
  }, [orderId]);

  const sendAIMessage = async (message: string) => {
    if (loading) return;

    setLoading(true);
    setAiMessages((prev) => [
      ...prev,
      {
        roomId: orderId,
        text: message,
        senderId: deliveryPersonId,
        time: new Date().toISOString(),
      },
    ]);

    try {
      const response = await axios.post("/api/chat/ai-chat-suggestions", {
        message,
        role: "DELIVERYGUY",
      });

      setAiMessages((prev) => [
        ...prev,
        {
          roomId: orderId,
          text: response.data.reply,
          senderId: "AI",
          time: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      console.error("AI Chat Error:", error);

      setAiMessages((prev) => [
        ...prev,
        {
          roomId: orderId,
          text: "Sorry, the AI assistant is busy. Please try again in a moment.",
          senderId: "AI",
          time: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = () => {
    if (!text.trim() || loading) return;

    if (chatMode === "AI") {
      sendAIMessage(text);
    } else {
      getSocket().emit("send-message", {
        roomId: orderId,
        text,
        senderId: deliveryPersonId,
        time: new Date().toISOString(),
      });
    }

    setText("");
  };

  return (
    <div className="mt-3 flex h-107.5 w-full flex-col rounded-3xl border bg-white p-4 shadow-lg">
      <h2 className="mb-3 font-bold text-gray-800">
        {chatMode === "AI" ? "AI Assistant" : "Chat with customer"}
      </h2>
      <hr className="text-gray-300" />

      <div className="mb-5 mt-2 flex gap-2">
        <button
          onClick={() => setChatMode("CUSTOMER")}
          className={`rounded-lg px-3 py-2 text-sm cursor-pointer ${
            chatMode === "CUSTOMER"
              ? "bg-orange-600 text-white"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          Customer
        </button>

        <button
          onClick={() => setChatMode("AI")}
          className={`rounded-lg px-3 py-2 text-sm cursor-pointer ${
            chatMode === "AI"
              ? "bg-orange-600 text-white"
              : "bg-gray-100 text-gray-600"
          }`}
        >
          AI Assistant
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto py-3">
        {messages.length === 0 && (
          <p className="m-auto text-sm text-gray-400">No messages yet</p>
        )}

        {messages.map((message, index) => {
          const isAI = message.senderId === "AI";
          const isMine = String(message.senderId) === deliveryPersonId;

          const previous = messages[index - 1];
          const showDate =
            !previous ||
            new Date(previous.time).toDateString() !==
              new Date(message.time).toDateString();

          return (
            <div key={message._id ?? index} className="flex flex-col gap-3">
              {showDate && (
                <div className="my-1 flex justify-center">
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-500">
                    {formatDateLabel(message.time)}
                  </span>
                </div>
              )}

              <div
                className={`flex max-w-[75%] flex-col ${
                  isMine ? "items-end self-end" : "items-start self-start"
                }`}
              >
                <span className="mb-1 text-xs text-gray-500">
                  {isAI ? "AI Assistant" : isMine ? "You" : "Customer"} ·{" "}
                  {formatTime(message.time)}
                </span>

                <div
                  className={`rounded-2xl px-3 py-2 text-sm ${
                    isMine
                      ? "rounded-br-sm bg-orange-600 text-white"
                      : isAI
                        ? "rounded-bl-sm border border-orange-200 bg-orange-50 text-gray-800"
                        : "rounded-bl-sm bg-gray-100 text-gray-800"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {chatMode === "AI" && (
        <div className="mb-3 flex flex-wrap gap-2">
          {aiSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => sendAIMessage(suggestion)}
              disabled={loading}
              className="rounded-full border border-orange-200 px-3 py-1.5 text-xs text-orange-600 hover:bg-orange-50 disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 flex w-full gap-2 border-t pt-3">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder={
            chatMode === "AI" ? "Ask the AI assistant..." : "Type a message..."
          }
          wrapperClassName="flex-1 min-w-0"
          className="bg-gray-100 py-2"
        />

        <Button
          onClick={sendMessage}
          disabled={loading}
          className="rounded-xl bg-orange-600 p-2 text-white hover:bg-orange-700"
        >
          <Send size={18} />
        </Button>
      </div>
    </div>
  );
};

export default DeliveryPersonChat;
