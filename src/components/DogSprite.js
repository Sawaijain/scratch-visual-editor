import React from "react";

export default function DogSprite() {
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
        <ellipse cx="50" cy="60" rx="25" ry="20" fill="#8B4513" stroke="#654321" strokeWidth="1.5" />
        {/* Head */}
        <circle cx="50" cy="35" r="20" fill="#8B4513" stroke="#654321" strokeWidth="1.5" />
        {/* Snout */}
        <ellipse cx="50" cy="40" rx="8" ry="6" fill="#D2B48C" stroke="#654321" strokeWidth="1" />
        {/* Nose */}
        <ellipse cx="50" cy="42" rx="3" ry="2" fill="#000" />
        {/* Ears */}
        <path
          d="M 35 25 Q 30 15 25 20 Q 30 25 35 25"
          fill="#654321"
          stroke="#654321"
          strokeWidth="1"
        />
        <path
          d="M 65 25 Q 70 15 75 20 Q 70 25 65 25"
          fill="#654321"
          stroke="#654321"
          strokeWidth="1"
        />
        {/* Eyes */}
        <circle cx="45" cy="32" r="3" fill="#FFF" />
        <circle cx="55" cy="32" r="3" fill="#FFF" />
        <circle cx="45" cy="32" r="1.5" fill="#000" />
        <circle cx="55" cy="32" r="1.5" fill="#000" />
        {/* Tail */}
        <path
          d="M 70 55 Q 85 50 85 65 Q 85 70 80 68 Q 75 66 70 60"
          fill="#8B4513"
          stroke="#654321"
          strokeWidth="1.5"
        />
        {/* Legs */}
        <rect x="40" y="75" width="6" height="15" fill="#654321" />
        <rect x="54" y="75" width="6" height="15" fill="#654321" />
        <rect x="32" y="78" width="6" height="12" fill="#654321" />
        <rect x="62" y="78" width="6" height="12" fill="#654321" />
      </g>
    </svg>
  );
}
