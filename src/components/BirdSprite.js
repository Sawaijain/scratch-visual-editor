import React from "react";

export default function BirdSprite() {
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
        {/* Body */}
        <ellipse cx="50" cy="50" rx="18" ry="15" fill="#FFD700" stroke="#FFA500" strokeWidth="1.5" />
        {/* Head */}
        <circle cx="35" cy="45" r="12" fill="#FFD700" stroke="#FFA500" strokeWidth="1.5" />
        {/* Beak */}
        <path
          d="M 25 45 L 20 43 L 20 47 Z"
          fill="#FF8C00"
          stroke="#FF6600"
          strokeWidth="1"
        />
        {/* Eye */}
        <circle cx="32" cy="42" r="3" fill="#FFF" />
        <circle cx="32" cy="42" r="1.5" fill="#000" />
        {/* Wing */}
        <ellipse cx="55" cy="48" rx="12" ry="10" fill="#FFA500" stroke="#FF8C00" strokeWidth="1" />
        {/* Tail */}
        <path
          d="M 65 50 Q 75 45 80 50 Q 75 55 65 50"
          fill="#FFA500"
          stroke="#FF8C00"
          strokeWidth="1.5"
        />
        {/* Feet */}
        <path
          d="M 45 62 L 42 68 L 48 68 Z"
          fill="#FF8C00"
          stroke="#FF6600"
          strokeWidth="1"
        />
        <path
          d="M 55 62 L 52 68 L 58 68 Z"
          fill="#FF8C00"
          stroke="#FF6600"
          strokeWidth="1"
        />
      </g>
    </svg>
  );
}
