import React, { useState, useEffect, useRef } from "react";
import { Modal, Image } from "antd";
import VoiceMessagePlayer from "./Replies/VoiceMessagePlayer";

/**
 * Detects if text contains RTL characters (Persian, Arabic, Hebrew, etc.)
 * @param {string} text - The text to check
 * @returns {boolean} - True if text contains RTL characters
 */
function isRTLText(text) {
  if (!text || typeof text !== "string") return false;

  // Persian/Arabic/Hebrew Unicode ranges
  const rtlPattern =
    /[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

  // Check if text contains RTL characters
  return rtlPattern.test(text);
}

/**
 * InstagramDMMockup - Authentic Instagram Direct Message interface mockup
 * @param {Object} props
 * @param {Array} props.messages - Array of message objects { type: 'sent'|'received', text: string, timestamp: string, avatar: string, sharedPost?: { accountName: string, accountAvatar: string, verified?: boolean, image: string, caption: string } }
 * @param {Array} props.contents - Array of reply contents to display
 * @param {Array} props.rules - Array of reply rules to cycle through
 * @param {string} props.userAvatar - User's avatar URL
 * @param {string} props.customerAvatar - Customer's avatar URL
 * @param {string} props.customerName - Customer's name
 */
export default function InstagramDMMockup({
  messages = [],
  contents = [],
  rules = [],
  userAvatar = "https://i.pravatar.cc/150?img=12",
  customerAvatar = "https://i.pravatar.cc/150?img=33",
  customerName = "Customer",
}) {
  const [currentRuleIndex, setCurrentRuleIndex] = useState(0);
  const [videoModalVisible, setVideoModalVisible] = useState(false);
  const [currentVideoUrl, setCurrentVideoUrl] = useState(null);
  const videoRef = useRef(null);

  // Reset rule index when rules change
  useEffect(() => {
    setCurrentRuleIndex(0);
  }, [rules]);

  // Cycle through rules every 3 seconds (only when no contents and multiple rules)
  useEffect(() => {
    if (rules && rules.length > 1 && (!contents || contents.length === 0)) {
      const interval = setInterval(() => {
        setCurrentRuleIndex((prev) => (prev + 1) % rules.length);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [rules, contents]);

  // Combine default messages with contents
  let allMessages = [];

  // Build messages: First rule (customer) + Contents (user) OR cycling rules
  if (rules && rules.length > 0) {
    // Always show first rule as customer message
    const firstRule = rules[0];
    const customerMessage = {
      type: "received", // Customer messages are "received"
      text: firstRule?.value || "",
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      avatar: customerAvatar,
    };

    // If contents are provided, show them as user messages after customer message
    if (contents && contents.length > 0) {
      const userMessages = contents
        .map((content) => {
          if (content.content_type === "text") {
            let buttons = content.buttons;
            if (typeof buttons === "string") {
              try {
                buttons = JSON.parse(buttons);
              } catch {
                buttons = null;
              }
            }
            return {
              type: "sent", // User messages are "sent"
              text: content.text,
              buttons: buttons && Array.isArray(buttons) ? buttons : null,
              timestamp: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              avatar: userAvatar,
            };
          } else if (content.content_type === "image" && content.file_url) {
            return {
              type: "sent",
              image: content.file_url,
              timestamp: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              avatar: userAvatar,
            };
          } else if (content.content_type === "video" && content.file_url) {
            return {
              type: "sent",
              video: content.file_url,
              thumbnail: content.thumbnail_url,
              timestamp: new Date().toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
              avatar: userAvatar,
            };
          } else if (content.content_type === "audio" && content.file_url) {
            return {
              type: "sent",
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
            // Quick replies are not shown as messages, they appear above input area
            // Return null to skip them in message rendering
            return null;
          }
          return null;
        })
        .filter(Boolean);

      allMessages = [customerMessage, ...userMessages];
    } else {
      // If no contents, show customer message (cycle if multiple rules)
      if (rules.length > 1) {
        // Cycle through rules (starting from index 0, then 1, 2, etc.)
        const currentRule = rules[currentRuleIndex];
        allMessages = [
          {
            type: "received",
            text: currentRule?.value || "",
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            avatar: customerAvatar,
          },
        ];
      } else {
        // Only one rule, show it
        allMessages = [customerMessage];
      }
    }
  } else if (contents && contents.length > 0) {
    // If only contents exist (no rules), show them as user messages
    allMessages = contents
      .map((content) => {
        if (content.content_type === "text") {
          let buttons = content.buttons;
          if (typeof buttons === "string") {
            try {
              buttons = JSON.parse(buttons);
            } catch {
              buttons = null;
            }
          }
          return {
            type: "sent",
            text: content.text,
            buttons: buttons && Array.isArray(buttons) ? buttons : null,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            avatar: userAvatar,
          };
        } else if (content.content_type === "image" && content.file_url) {
          return {
            type: "sent",
            image: content.file_url,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            avatar: userAvatar,
          };
        } else if (content.content_type === "video" && content.file_url) {
          return {
            type: "sent",
            video: content.file_url,
            thumbnail: content.thumbnail_url,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            avatar: userAvatar,
          };
        } else if (content.content_type === "audio" && content.file_url) {
          return {
            type: "sent",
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
              type: "sent",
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
    // If messages are provided, reverse their types
    allMessages = messages.map((msg) => ({
      ...msg,
      type: msg.type === "sent" ? "received" : "sent", // Reverse the type
    }));
  }
  // If no contents, no rules, and no messages, allMessages stays empty (no messages shown)

  return (
    <div
      className="flex flex-col items-center w-full max-w-sm mx-auto"
      dir="ltr"
    >
      <style>
        {`
          .quick-reply-scroll::-webkit-scrollbar {
            display: none;
          }
        `}
      </style>
      <div
        className="bg-white rounded-lg overflow-hidden shadow-2xl w-full flex flex-col"
        style={{ height: "600px" }}
      >
        {/* Header */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center gap-3 shadow-sm shrink-0">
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <div className="flex-1 flex items-center gap-3">
            <div className="relative">
              <img
                src={customerAvatar}
                alt={customerName}
                className="w-8 h-8 rounded-full object-cover"
              />
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
            </div>
            <div className="flex flex-col">
              <div className="text-sm font-semibold text-gray-900">
                {customerName}
              </div>
              <div className="text-xs text-gray-500">Active now</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
              <svg
                className="w-5 h-5 text-gray-900"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                />
              </svg>
            </button>
            <button className="p-1.5 hover:bg-gray-100 rounded-full transition-colors">
              <svg
                className="w-5 h-5 text-gray-900"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="bg-white flex-1 overflow-y-auto px-4 py-4 min-h-0 flex flex-col">
          <div className="flex-1 space-y-3">
            {allMessages.map((message, index) => (
              <div
                key={index}
                className={`flex items-end gap-2 ${
                  message.type === "sent" ? "justify-end" : "justify-start"
                }`}
              >
                {message.type === "received" && (
                  <img
                    src={message.avatar || customerAvatar}
                    alt="Avatar"
                    className="w-8 h-8 rounded-full object-cover shrink-0"
                  />
                )}

                <div
                  className={`max-w-[70%] ${
                    message.type === "sent" ? "order-2" : "order-1"
                  }`}
                >
                  {/* Shared Post (Instagram-style) */}
                  {message.sharedPost && (
                    <div className="relative">
                      <div className="bg-white rounded-2xl overflow-hidden border border-gray-200">
                        {/* Post Header */}
                        <div className="px-3 py-2.5 flex items-center gap-2 border-b border-gray-100">
                          <img
                            src={
                              message.sharedPost.accountAvatar ||
                              "https://i.pravatar.cc/150?img=5"
                            }
                            alt={message.sharedPost.accountName}
                            className="w-7 h-7 rounded-full object-cover"
                          />
                          <span className="text-sm font-semibold text-gray-900 flex items-center gap-1">
                            {message.sharedPost.accountName}
                            {message.sharedPost.verified && (
                              <svg
                                className="w-4 h-4 text-blue-500"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            )}
                          </span>
                        </div>
                        {/* Post Image */}
                        <div className="w-full">
                          <img
                            src={message.sharedPost.image}
                            alt="Post"
                            className="w-full h-auto object-cover"
                          />
                        </div>
                        {/* Post Caption */}
                        {message.sharedPost.caption && (
                          <div className="px-3 py-2 text-sm text-gray-900">
                            <span className="font-semibold">
                              {message.sharedPost.accountName}
                            </span>{" "}
                            {message.sharedPost.caption.length > 50
                              ? `${message.sharedPost.caption.substring(
                                  0,
                                  50
                                )}...`
                              : message.sharedPost.caption}
                          </div>
                        )}
                      </div>
                      {/* Interaction Icons - positioned to the left */}
                      <div className="absolute -left-12 top-1/2 transform -translate-y-1/2 flex flex-col gap-2">
                        <button className="w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-gray-700"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                            />
                          </svg>
                        </button>
                        <button className="w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center">
                          <svg
                            className="w-4 h-4 text-gray-700"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Text Message */}
                  {message.text && !message.sharedPost && (
                    <div
                      className={`rounded-2xl px-4 py-3 ${
                        message.type === "sent"
                          ? "bg-gray-200 text-gray-900 rounded-br-sm"
                          : "bg-white text-gray-900 rounded-bl-sm border border-gray-200"
                      }`}
                      dir={isRTLText(message.text) ? "rtl" : "ltr"}
                      style={{
                        fontSize: "14px",
                        lineHeight: "20px",
                        wordWrap: "break-word",
                      }}
                    >
                      <div className="mb-2">{message.text}</div>

                      {/* Buttons */}
                      {message.buttons &&
                        Array.isArray(message.buttons) &&
                        message.buttons.length > 0 && (
                          <div className="space-y-2 mt-3">
                            {message.buttons.map((button, idx) => {
                              const buttonText =
                                button.title ||
                                button.text ||
                                (typeof button === "string"
                                  ? button
                                  : JSON.stringify(button));
                              return (
                                <button
                                  key={idx}
                                  className="w-full bg-gray-100 hover:bg-gray-200 rounded-lg px-4 py-2.5 text-sm font-semibold text-gray-900 text-center transition-colors"
                                  dir={isRTLText(buttonText) ? "rtl" : "ltr"}
                                  style={{
                                    fontSize: "14px",
                                    fontWeight: "600",
                                  }}
                                >
                                  {buttonText}
                                </button>
                              );
                            })}
                          </div>
                        )}
                    </div>
                  )}

                  {/* Image Message (regular, not shared post) */}
                  {message.image && !message.sharedPost && (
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
                    <div className="rounded-2xl overflow-hidden">
                      {message.thumbnail &&
                      typeof message.thumbnail === "string" &&
                      message.thumbnail.trim() !== "" ? (
                        <img
                          src={message.thumbnail}
                          alt="Video thumbnail"
                          className="max-w-full h-auto cursor-pointer block"
                          style={{
                            maxWidth: "200px",
                            display: "block",
                            margin: 0,
                            padding: 0,
                          }}
                          onClick={() => {
                            setCurrentVideoUrl(message.video);
                            setVideoModalVisible(true);
                          }}
                        />
                      ) : (
                        <div
                          className="max-w-full h-auto cursor-pointer bg-gray-200 flex items-center justify-center"
                          style={{ maxWidth: "200px", minHeight: "150px" }}
                          onClick={() => {
                            setCurrentVideoUrl(message.video);
                            setVideoModalVisible(true);
                          }}
                        >
                          <span className="text-gray-500 text-sm">
                            No thumbnail
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Audio Message */}
                  {message.audio && (
                    <VoiceMessagePlayer
                      audioUrl={message.audio}
                      type={message.type}
                      compact={false}
                    />
                  )}
                </div>

                {message.type === "sent" && (
                  <img
                    src={message.avatar || userAvatar}
                    alt="Avatar"
                    className="w-8 h-8 rounded-full object-cover shrink-0 order-3"
                  />
                )}
              </div>
            ))}
          </div>

          {/* Quick Replies - Positioned above input area */}
          {(() => {
            // Find quick replies from contents
            const quickReplyContent = contents.find(
              (content) =>
                content.content_type === "quick_reply" && content.quick_replies
            );

            if (quickReplyContent) {
              let quickReplies = quickReplyContent.quick_replies;
              if (typeof quickReplies === "string") {
                try {
                  quickReplies = JSON.parse(quickReplies);
                } catch {
                  quickReplies = [];
                }
              }

              if (Array.isArray(quickReplies) && quickReplies.length > 0) {
                return (
                  <div className="mt-auto pt-2 pb-2 shrink-0">
                    <div
                      className="overflow-x-auto quick-reply-scroll"
                      style={{
                        scrollbarWidth: "none",
                        msOverflowStyle: "none",
                      }}
                    >
                      <div
                        className="flex gap-2 px-1"
                        style={{ minWidth: "max-content" }}
                      >
                        {quickReplies.map((reply, idx) => {
                          const replyText =
                            typeof reply === "string"
                              ? reply
                              : reply.title ||
                                reply.payload ||
                                JSON.stringify(reply);
                          return (
                            <button
                              key={idx}
                              className="bg-white border border-gray-300 rounded-full px-4 py-2 text-sm text-gray-900 hover:bg-gray-50 transition-colors whitespace-nowrap shrink-0"
                              style={{
                                fontSize: "14px",
                                fontWeight: "500",
                              }}
                            >
                              {replyText}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              }
            }
            return null;
          })()}
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 px-3 py-2.5 shrink-0">
          <div className="bg-gray-200 rounded-full flex items-center gap-1.5 px-2 py-1.5">
            <button className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center hover:bg-blue-600 transition-colors shrink-0">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </button>
            <input
              type="text"
              placeholder="Message..."
              className="flex-1 bg-transparent border-0 px-2 py-1 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none min-w-0"
              style={{ fontSize: "14px" }}
              readOnly
            />
            <button className="p-1 hover:bg-gray-100 rounded-full transition-colors shrink-0">
              <svg
                className="w-4 h-4 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            </button>
            <button className="p-1 hover:bg-gray-100 rounded-full transition-colors shrink-0">
              <svg
                className="w-4 h-4 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </button>
            <button className="p-1 hover:bg-gray-100 rounded-full transition-colors shrink-0">
              <svg
                className="w-4 h-4 text-gray-600"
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
            <button className="p-1 hover:bg-gray-100 rounded-full transition-colors shrink-0">
              <svg
                className="w-4 h-4 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Video Modal */}
      <Modal
        open={videoModalVisible}
        onCancel={() => {
          if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.currentTime = 0;
          }
          setVideoModalVisible(false);
          setCurrentVideoUrl(null);
        }}
        footer={null}
        width="auto"
        centered
        styles={{
          body: { padding: "24px" },
        }}
      >
        {currentVideoUrl && (
          <video
            ref={videoRef}
            src={currentVideoUrl}
            controls
            autoPlay
            style={{ maxWidth: "90vw", maxHeight: "90vh", display: "block" }}
          >
            Your browser does not support the video tag.
          </video>
        )}
      </Modal>
    </div>
  );
}
