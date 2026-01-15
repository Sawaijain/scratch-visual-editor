import React from "react";

export default function StarSprite() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="100"
      height="100"
      viewBox="0 0 100 100"
      version="1.1"
      xmlSpace="preserve"
    >
      <g>
        {/* Star shape */}
        <path
          d="M 50 10 L 55 35 L 80 35 L 60 50 L 65 75 L 50 60 L 35 75 L 40 50 L 20 35 L 45 35 Z"
          fill="#FFD700"
          stroke="#FFA500"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Inner star */}
        <path
          d="M 50 25 L 52 35 L 62 35 L 54 40 L 56 50 L 50 45 L 44 50 L 46 40 L 38 35 L 48 35 Z"
          fill="#FFF"
          opacity="0.8"
        />
        {/* Sparkle effects */}
        <circle cx="30" cy="20" r="2" fill="#FFF" opacity="0.7" />
        <circle cx="70" cy="25" r="1.5" fill="#FFF" opacity="0.7" />
        <circle cx="25" cy="60" r="1.5" fill="#FFF" opacity="0.7" />
        <circle cx="75" cy="65" r="2" fill="#FFF" opacity="0.7" />
      </g>
    </svg>
  );
}
