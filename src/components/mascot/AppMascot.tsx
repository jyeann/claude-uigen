"use client";

import { useState, useEffect, useCallback, useRef } from "react";

type Mood = "idle" | "happy" | "thinking" | "sleeping";

const CLICK_MESSAGES = [
  "Meow~ 🐾",
  "Hello there! 👋",
  "Pet me!",
  "*purrs loudly*",
  "I believe in you! ✨",
  "Code is love 💜",
  "You got this!",
  "*head boop*",
];

const THINKING_MESSAGES = [
  "Thinking...",
  "Hmm... 🤔",
  "Calculating...",
  "Let me see...",
];

export function AppMascot({ thinking = false }: { thinking?: boolean }) {
  const [mood, setMood] = useState<Mood>("idle");
  const [blinking, setBlinking] = useState(false);
  const [bubbleText, setBubbleText] = useState("");
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [tailPhase, setTailPhase] = useState(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bubbleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Keep thinking mood in sync with parent
  useEffect(() => {
    if (thinking) {
      setMood("thinking");
      const msg = THINKING_MESSAGES[Math.floor(Math.random() * THINKING_MESSAGES.length)];
      showBubble(msg);
    } else if (mood === "thinking") {
      setMood("idle");
      resetIdleTimer();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thinking]);

  // Blink interval
  useEffect(() => {
    const schedule = () => {
      const delay = 2500 + Math.random() * 3000;
      return setTimeout(() => {
        if (mood !== "sleeping") {
          setBlinking(true);
          setTimeout(() => setBlinking(false), 140);
        }
        timerRef.current = schedule();
      }, delay);
    };
    const timerRef = { current: schedule() };
    return () => clearTimeout(timerRef.current);
  }, [mood]);

  // Tail wag interval
  useEffect(() => {
    const interval = setInterval(() => {
      if (mood !== "sleeping") setTailPhase((p) => (p + 1) % 2);
    }, 550);
    return () => clearInterval(interval);
  }, [mood]);

  const resetIdleTimer = useCallback(() => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setMood("sleeping");
    }, 30000);
  }, []);

  // Start idle timer on mount
  useEffect(() => {
    resetIdleTimer();
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [resetIdleTimer]);

  const showBubble = (text: string) => {
    if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
    setBubbleText(text);
    setBubbleVisible(true);
    bubbleTimerRef.current = setTimeout(() => setBubbleVisible(false), 2400);
  };

  const handleClick = useCallback(() => {
    if (mood === "thinking") return;
    setMood("happy");
    resetIdleTimer();
    const msg = CLICK_MESSAGES[Math.floor(Math.random() * CLICK_MESSAGES.length)];
    showBubble(msg);
    setTimeout(() => setMood("idle"), 2000);
  }, [mood, resetIdleTimer]);

  // Derived eye/mouth shapes
  const eyesAreClosed = blinking || mood === "sleeping";
  const tailRotate = tailPhase === 0 ? -22 : 22;

  return (
    <>
      <style>{`
        @keyframes mascot-bob {
          0%, 100% { transform: translateY(0px); }
          50%       { transform: translateY(-7px); }
        }
        @keyframes mascot-sleep {
          0%, 100% { transform: translateY(0px) rotate(-3deg); }
          50%       { transform: translateY(-3px) rotate(3deg); }
        }
        @keyframes mascot-happy {
          0%, 100% { transform: translateY(0px) scale(1); }
          25%       { transform: translateY(-10px) scale(1.05); }
          75%       { transform: translateY(-5px) scale(1.02); }
        }
        @keyframes bubble-in {
          0%   { opacity: 0; transform: translateX(-50%) scale(0.6) translateY(8px); }
          20%  { opacity: 1; transform: translateX(-50%) scale(1.05) translateY(0px); }
          30%  { transform: translateX(-50%) scale(1) translateY(0px); }
          80%  { opacity: 1; transform: translateX(-50%) scale(1) translateY(0px); }
          100% { opacity: 0; transform: translateX(-50%) scale(0.9) translateY(-6px); }
        }
        @keyframes zzz-float {
          0%   { opacity: 0;   transform: translate(0px, 0px) scale(0.8); }
          30%  { opacity: 1; }
          100% { opacity: 0;   transform: translate(6px, -18px) scale(1.1); }
        }
        .mascot-body {
          animation: mascot-bob 2.2s ease-in-out infinite;
          cursor: pointer;
          transition: filter 0.15s;
          filter: drop-shadow(0 4px 12px rgba(139, 92, 246, 0.35));
        }
        .mascot-body:hover  { filter: drop-shadow(0 6px 16px rgba(139, 92, 246, 0.55)) brightness(1.08); }
        .mascot-body:active { filter: drop-shadow(0 2px 6px rgba(139, 92, 246, 0.4))  brightness(0.95); }
        .mascot-sleeping { animation: mascot-sleep 3s ease-in-out infinite !important; }
        .mascot-happy    { animation: mascot-happy 0.5s ease-in-out 3; }
        .mascot-tail     { transition: transform 0.45s ease-in-out; }
        .speech-bubble   { animation: bubble-in 2.6s ease-in-out forwards; }
        .zzz-1 { animation: zzz-float 2s ease-in-out infinite 0s; }
        .zzz-2 { animation: zzz-float 2s ease-in-out infinite 0.65s; }
        .zzz-3 { animation: zzz-float 2s ease-in-out infinite 1.3s; }
      `}</style>

      <div
        className="fixed bottom-5 left-5 z-50 select-none"
        style={{ width: 90 }}
      >
        {/* Speech bubble */}
        {bubbleVisible && (
          <div
            className="speech-bubble absolute bottom-full left-1/2 mb-3 px-3 py-1.5 bg-white rounded-2xl text-xs font-semibold text-neutral-700 shadow-xl whitespace-nowrap pointer-events-none"
          >
            {bubbleText}
            {/* Bubble arrow */}
            <span
              className="absolute top-full left-1/2 block w-0 h-0"
              style={{
                transform: "translateX(-50%)",
                borderLeft: "6px solid transparent",
                borderRight: "6px solid transparent",
                borderTop: "6px solid white",
              }}
            />
          </div>
        )}

        {/* The cat */}
        <svg
          className={`mascot-body ${mood === "sleeping" ? "mascot-sleeping" : ""} ${mood === "happy" ? "mascot-happy" : ""}`}
          onClick={handleClick}
          viewBox="0 0 100 115"
          width="90"
          height="103"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="App mascot"
          role="img"
        >
          {/* ── Tail ── */}
          <path
            className="mascot-tail"
            d="M 28 88 Q 4 78 7 62 Q 9 52 20 56"
            stroke="#a78bfa"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            style={{ transformOrigin: "20px 56px", transform: `rotate(${tailRotate}deg)` }}
          />

          {/* ── Body ── */}
          <ellipse cx="50" cy="84" rx="29" ry="26" fill="#c4b5fd" />

          {/* Belly highlight */}
          <ellipse cx="50" cy="87" rx="16" ry="13" fill="#ddd6fe" opacity="0.7" />

          {/* ── Head ── */}
          <circle cx="50" cy="41" r="27" fill="#c4b5fd" />

          {/* ── Ears ── */}
          <polygon points="22,22 15,3 35,17" fill="#c4b5fd" />
          <polygon points="78,22 85,3 65,17" fill="#c4b5fd" />
          {/* Inner ears */}
          <polygon points="23,20 18,7 33,17" fill="#f9a8d4" />
          <polygon points="77,20 82,7 67,17" fill="#f9a8d4" />

          {/* ── Eyes ── */}
          {eyesAreClosed ? (
            <>
              <line x1="37" y1="39" x2="45" y2="39" stroke="#3b1f6e" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="55" y1="39" x2="63" y2="39" stroke="#3b1f6e" strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : mood === "happy" ? (
            <>
              <path d="M37 41 Q41 34 45 41" stroke="#3b1f6e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
              <path d="M55 41 Q59 34 63 41" stroke="#3b1f6e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            </>
          ) : mood === "thinking" ? (
            <>
              <circle cx="41" cy="39" r="5" fill="#3b1f6e" />
              <circle cx="59" cy="37" r="5" fill="#3b1f6e" />
              <circle cx="43" cy="37" r="1.5" fill="white" />
              <circle cx="61" cy="35" r="1.5" fill="white" />
            </>
          ) : (
            <>
              <circle cx="41" cy="39" r="5" fill="#3b1f6e" />
              <circle cx="59" cy="39" r="5" fill="#3b1f6e" />
              <circle cx="43" cy="37" r="1.5" fill="white" />
              <circle cx="61" cy="37" r="1.5" fill="white" />
            </>
          )}

          {/* ── Nose ── */}
          <ellipse cx="50" cy="48" rx="3" ry="2.2" fill="#f9a8d4" />

          {/* ── Mouth ── */}
          {mood === "happy" ? (
            <path d="M44 53 Q50 59 56 53" stroke="#3b1f6e" strokeWidth="2" fill="none" strokeLinecap="round" />
          ) : mood === "sleeping" ? (
            <path d="M46 53 Q50 55 54 53" stroke="#3b1f6e" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <path d="M47 52 L44 55" stroke="#3b1f6e" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M53 52 L56 55" stroke="#3b1f6e" strokeWidth="1.5" strokeLinecap="round" />
            </>
          )}

          {/* ── Whiskers ── */}
          <line x1="18" y1="46" x2="40" y2="49" stroke="#3b1f6e" strokeWidth="1" opacity="0.3" />
          <line x1="18" y1="51" x2="40" y2="51" stroke="#3b1f6e" strokeWidth="1" opacity="0.3" />
          <line x1="60" y1="49" x2="82" y2="46" stroke="#3b1f6e" strokeWidth="1" opacity="0.3" />
          <line x1="60" y1="51" x2="82" y2="51" stroke="#3b1f6e" strokeWidth="1" opacity="0.3" />

          {/* ── Paws ── */}
          <ellipse cx="33" cy="106" rx="10" ry="7" fill="#b8a3fc" />
          <ellipse cx="67" cy="106" rx="10" ry="7" fill="#b8a3fc" />

          {/* ── Sleeping ZZZs ── */}
          {mood === "sleeping" && (
            <>
              <text className="zzz-1" x="72" y="35" fontSize="9"  fill="#818cf8" fontWeight="bold" fontFamily="sans-serif">z</text>
              <text className="zzz-2" x="80" y="26" fontSize="11" fill="#818cf8" fontWeight="bold" fontFamily="sans-serif">z</text>
              <text className="zzz-3" x="89" y="16" fontSize="13" fill="#818cf8" fontWeight="bold" fontFamily="sans-serif">Z</text>
            </>
          )}
        </svg>
      </div>
    </>
  );
}
