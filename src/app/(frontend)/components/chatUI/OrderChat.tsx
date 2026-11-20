"use client";

import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import axios from "axios";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { getSocket } from "../../../../lib/socket";
import { formatDateLabel, formatTime } from "../../../../lib/formatDateTime";

interface OrderChatProps {
  orderId: string;
  currentUserId: string;
  title: string;
  otherPersonLabel: string;
}

interface ChatMessage {
  _id?: string;
  roomId: string;
  text: string;
  senderId: string;
  time: string;
}

const OrderChat = ({
  orderId,
  currentUserId,
  title,
  otherPersonLabel,
}: OrderChatProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");

  useEffect(() => {
    const socket = getSocket();
    socket.emit("chat-connection", orderId);

    const onMessage = (message: ChatMessage) => {
      setMessages((prev) => [...prev, message]);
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
        setMessages(response.data);
      } catch (error) {
        console.log(error);
      }
    };
    fetchMessages();
  }, [orderId]);

  const sendMessage = () => {
    if (!text.trim()) return;

    const socket = getSocket();
    socket.emit("send-message", {
      roomId: orderId,
      text,
      senderId: currentUserId,
      time: new Date().toISOString(),
    });
    setText("");
  };

  return (
    <div className="mt-3 flex h-107.5 w-full flex-col rounded-3xl border bg-white p-4 shadow-lg">
      <h2 className="mb-3 font-bold text-gray-800">{title}</h2>
      <hr className="text-gray-300" />

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto py-3">
        {messages.length === 0 && (
          <p className="m-auto text-sm text-gray-400">No messages yet</p>
        )}

        {messages.map((message, index) => {
          const isMine = String(message.senderId) === String(currentUserId);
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
                  {isMine ? "You" : otherPersonLabel} ·{" "}
                  {formatTime(message.time)}
                </span>
                <div
                  className={`rounded-2xl px-3 py-2 text-sm ${
                    isMine
                      ? "rounded-br-sm bg-orange-600 text-white"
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

      <div className="mt-3 flex w-full gap-2 border-t pt-3">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Type a message..."
          wrapperClassName="flex-1 min-w-0"
          className="bg-gray-100 py-2"
        />
        <Button
          onClick={sendMessage}
          className="rounded-xl bg-orange-600 p-2 text-white hover:bg-orange-700"
        >
          <Send size={18} />
        </Button>
      </div>
    </div>
  );
};

export default OrderChat;
