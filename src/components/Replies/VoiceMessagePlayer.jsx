import { useState, useRef, useEffect } from "react";

/**
 * VoiceMessagePlayer - Instagram-style voice message player with waveform visualization
 * @param {Object} props
 * @param {string} props.audioUrl - URL of the audio file
 * @param {string} props.type - Message type: 'sent' or 'received' (default: 'sent')
 * @param {boolean} props.compact - Compact mode for smaller displays (default: false)
 */
export default function VoiceMessagePlayer({ audioUrl, type = "sent", compact = false }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [waveform, setWaveform] = useState([]);
  const audioRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Generate random waveform data (simulating audio waveform)
  useEffect(() => {
    // Generate 50 bars for the waveform
    const bars = Array.from({ length: 50 }, () => Math.random() * 0.6 + 0.2);
    setWaveform(bars);
  }, [audioUrl]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => {
      setCurrentTime(audio.currentTime);
      setDuration(audio.duration || 0);
      if (isPlaying) {
        animationFrameRef.current = requestAnimationFrame(updateTime);
      }
    };

    const handleLoadedMetadata = () => {
      setDuration(audio.duration || 0);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    if (isPlaying) {
      animationFrameRef.current = requestAnimationFrame(updateTime);
    }

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, audioUrl]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Color scheme based on message type
  const bgColor = type === "sent" ? "bg-gray-200" : "bg-white border border-gray-200";
  const playButtonColor = type === "sent" ? "bg-gray-700" : "bg-gray-600";
  const waveformColor = type === "sent" ? "bg-gray-600" : "bg-gray-500";

  return (
    <div className={`${bgColor} rounded-2xl px-4 py-3 flex items-center gap-3 ${type === "sent" ? "rounded-br-sm" : "rounded-bl-sm"}`}>
      <audio ref={audioRef} src={audioUrl} preload="metadata" />
      
      {/* Play/Pause Button */}
      <button
        onClick={togglePlay}
        className={`${playButtonColor} rounded-full w-8 h-8 flex items-center justify-center shrink-0 transition-all hover:opacity-80`}
        aria-label={isPlaying ? "Pause" : "Play"}
      >
        {isPlaying ? (
          <svg
            className="w-4 h-4 text-white ml-0.5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        ) : (
          <svg
            className="w-4 h-4 text-white ml-0.5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
          </svg>
        )}
      </button>

      {/* Waveform Visualization */}
      <div className="flex-1 flex items-center gap-2 min-w-0 overflow-hidden">
        <div className="flex items-center gap-0.5 flex-1 h-8 relative overflow-hidden">
          {waveform.map((height, index) => {
            const isActive = (index / waveform.length) * 100 <= progress;
            const barHeight = compact ? height * 16 : height * 20;
            return (
              <div
                key={index}
                className={`${waveformColor} transition-all duration-75 ${
                  isActive ? "opacity-100" : "opacity-40"
                }`}
                style={{
                  width: "2px",
                  minHeight: "4px",
                  maxHeight: "20px",
                  height: `${Math.min(barHeight, 20)}px`,
                  borderRadius: "1px",
                  flexShrink: 0,
                }}
              />
            );
          })}
        </div>

        {/* Time Display */}
        <div className="text-xs text-gray-600 shrink-0 font-medium whitespace-nowrap">
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>
      </div>
    </div>
  );
}

