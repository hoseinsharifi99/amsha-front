import React from "react";
import { useRTL } from "../hooks/useRTL";

/**
 * InstagramDMMockup - Authentic Instagram Direct Message interface mockup
 * @param {Object} props
 * @param {Array} props.messages - Array of message objects { type: 'sent'|'received', text: string, timestamp: string, avatar: string }
 * @param {Array} props.contents - Array of reply contents to display
 * @param {string} props.userAvatar - User's avatar URL
 * @param {string} props.customerAvatar - Customer's avatar URL
 * @param {string} props.customerName - Customer's name
 */
export default function InstagramDMMockup({
  messages = [],
  contents = [],
  userAvatar = "https://via.placeholder.com/40",
  customerAvatar = "https://via.placeholder.com/40",
  customerName = "Customer",
}) {
  const isRTL = useRTL();

  // Combine default messages with contents
  let allMessages = [];

  // If contents are provided, use them
  if (contents && contents.length > 0) {
    allMessages = contents
      .map((content) => {
        if (content.content_type === "text") {
          return {
            type: "received",
            text: content.text,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            avatar: userAvatar,
          };
        } else if (content.content_type === "image" && content.file_url) {
          return {
            type: "received",
            image: content.file_url,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            avatar: userAvatar,
          };
        } else if (content.content_type === "video" && content.file_url) {
          return {
            type: "received",
            video: content.file_url,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            avatar: userAvatar,
          };
        } else if (content.content_type === "audio" && content.file_url) {
          return {
            type: "received",
            audio: content.file_url,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            avatar: userAvatar,
          };
        } else if (
          content.content_type === "quick_reply" &&
          content.quick_replies
        ) {
          // Handle quick_replies - can be array of strings or objects
          let quickReplies = content.quick_replies;
          if (typeof quickReplies === "string") {
            try {
              quickReplies = JSON.parse(quickReplies);
            } catch {
              quickReplies = [];
            }
          }
          if (Array.isArray(quickReplies) && quickReplies.length > 0) {
            return {
              type: "received",
              quickReplies: quickReplies,
              timestamp: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              avatar: userAvatar,
            };
          }
        }
        return null;
      })
      .filter(Boolean);
  } else if (messages && messages.length > 0) {
    // If messages are provided, use them
    allMessages = messages;
  } else {
    // Default messages if none provided
    allMessages = [
      {
        type: "sent",
        text: "Hey! What are your store hours?",
        timestamp: "10:30 AM",
        avatar: customerAvatar,
      },
      {
        type: "received",
        text: "Hi! We're open Mon-Fri 9-6 and Sat-Sun 10-4. How can we help?",
        timestamp: "10:31 AM",
        avatar: userAvatar,
      },
    ];
  }

  return (
    <div className="flex flex-col items-center w-full max-w-sm">
      <div
        className="bg-white rounded-lg overflow-hidden shadow-2xl w-full"
        style={{ height: "600px" }}
      >
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3">
          <button className="p-1 hover:bg-gray-100 rounded-full transition-colors">
            <svg
              className="w-6 h-6 text-gray-900"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              style={{ transform: isRTL ? "scaleX(-1)" : "none" }}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <img
            src={customerAvatar}
            alt={customerName}
            className="w-8 h-8 rounded-full object-cover"
          />
          <div className="flex-1">
            <div className="text-sm font-semibold text-gray-900">
              {customerName}
            </div>
            <div className="text-xs text-gray-500">Active now</div>
          </div>
          <button className="p-1 hover:bg-gray-100 rounded-full transition-colors">
            <svg
              className="w-6 h-6 text-gray-900"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
              />
            </svg>
          </button>
        </div>

        {/* Messages Area */}
        <div
          className="bg-gray-50 h-full overflow-y-auto px-4 py-4"
          style={{ height: "calc(600px - 140px)" }}
        >
          <div className="space-y-3">
            {allMessages.map((message, index) => (
              <div
                key={index}
                className={`flex items-end gap-2 ${
                  message.type === "sent" ? "justify-end" : "justify-start"
                }`}
              >
                {message.type === "received" && (
                  <img
                    src={message.avatar || userAvatar}
                    alt="Avatar"
                    className="w-8 h-8 rounded-full object-cover shrink-0"
                  />
                )}

                <div
                  className={`max-w-[70%] ${
                    message.type === "sent" ? "order-2" : "order-1"
                  }`}
                >
                  {/* Text Message */}
                  {message.text && (
                    <div
                      className={`rounded-2xl px-4 py-2 ${
                        message.type === "sent"
                          ? "bg-gray-200 text-gray-900 rounded-br-sm"
                          : "bg-white text-gray-900 rounded-bl-sm border border-gray-200"
                      }`}
                      style={{
                        fontSize: "14px",
                        lineHeight: "20px",
                        wordWrap: "break-word",
                      }}
                    >
                      {message.text}
                    </div>
                  )}

                  {/* Image Message */}
                  {message.image && (
                    <div className="rounded-2xl overflow-hidden border border-gray-200">
                      <img
                        src={message.image}
                        alt="Shared"
                        className="max-w-full h-auto"
                        style={{ maxWidth: "200px" }}
                      />
                    </div>
                  )}

                  {/* Video Message */}
                  {message.video && (
                    <div className="rounded-2xl overflow-hidden border border-gray-200">
                      <video
                        src={message.video}
                        className="max-w-full h-auto"
                        style={{ maxWidth: "200px" }}
                        controls
                      />
                    </div>
                  )}

                  {/* Audio Message */}
                  {message.audio && (
                    <div className="bg-white rounded-2xl px-4 py-3 border border-gray-200 flex items-center gap-2">
                      <svg
                        className="w-5 h-5 text-gray-600"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.793L4.617 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.617l3.766-3.793a1 1 0 011.617.793zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <div className="flex-1">
                        <div className="text-xs text-gray-500">
                          Voice message
                        </div>
                        <audio
                          src={message.audio}
                          controls
                          className="w-full h-6"
                        />
                      </div>
                    </div>
                  )}

                  {/* Quick Replies */}
                  {message.quickReplies &&
                    Array.isArray(message.quickReplies) && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {message.quickReplies.map((reply, idx) => {
                          const replyText =
                            typeof reply === "string"
                              ? reply
                              : reply.title ||
                                reply.payload ||
                                JSON.stringify(reply);
                          return (
                            <button
                              key={idx}
                              className="bg-white border border-gray-300 rounded-full px-4 py-2 text-sm text-gray-900 hover:bg-gray-50 transition-colors"
                            >
                              {replyText}
                            </button>
                          );
                        })}
                      </div>
                    )}

                  {/* Timestamp and Read Receipt */}
                  <div
                    className={`flex items-center gap-1 mt-1 ${
                      message.type === "sent" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <span
                      className="text-xs text-gray-500"
                      style={{ fontSize: "11px", color: "#8E8E8E" }}
                    >
                      {message.timestamp}
                    </span>
                    {message.type === "sent" && (
                      <svg
                        className="w-4 h-4 text-blue-500"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                </div>

                {message.type === "sent" && (
                  <img
                    src={message.avatar || customerAvatar}
                    alt="Avatar"
                    className="w-8 h-8 rounded-full object-cover shrink-0 order-3"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Input Area */}
        <div className="bg-white border-t border-gray-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <svg
                className="w-6 h-6 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                />
              </svg>
            </button>
            <input
              type="text"
              placeholder="Message..."
              className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              style={{ fontSize: "14px" }}
              readOnly
            />
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <svg
                className="w-6 h-6 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <svg
                className="w-6 h-6 text-blue-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
