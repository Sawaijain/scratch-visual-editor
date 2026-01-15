import React from "react";

export default function RobotSprite() {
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
        {/* Head */}
        <rect x="30" y="20" width="40" height="35" rx="5" fill="#C0C0C0" stroke="#808080" strokeWidth="2" />
        {/* Antenna */}
        <circle cx="50" cy="15" r="3" fill="#FF0000" />
        <line x1="50" y1="15" x2="50" y2="20" stroke="#808080" strokeWidth="2" />
        {/* Eyes */}
        <rect x="35" y="28" width="8" height="8" rx="2" fill="#00FF00" />
        <rect x="57" y="28" width="8" height="8" rx="2" fill="#00FF00" />
        {/* Mouth */}
        <rect x="40" y="40" width="20" height="3" rx="1" fill="#808080" />
        {/* Body */}
        <rect x="25" y="55" width="50" height="35" rx="5" fill="#A0A0A0" stroke="#606060" strokeWidth="2" />
        {/* Chest panel */}
        <rect x="35" y="60" width="30" height="20" rx="3" fill="#808080" stroke="#606060" strokeWidth="1" />
        <circle cx="45" cy="70" r="2" fill="#00FF00" />
        <circle cx="50" cy="70" r="2" fill="#00FF00" />
        <circle cx="55" cy="70" r="2" fill="#00FF00" />
        {/* Arms */}
        <rect x="15" y="58" width="12" height="25" rx="3" fill="#C0C0C0" stroke="#808080" strokeWidth="2" />
        <rect x="73" y="58" width="12" height="25" rx="3" fill="#C0C0C0" stroke="#808080" strokeWidth="2" />
        {/* Hands */}
        <rect x="12" y="80" width="8" height="8" rx="2" fill="#808080" />
        <rect x="80" y="80" width="8" height="8" rx="2" fill="#808080" />
        {/* Legs */}
        <rect x="30" y="88" width="12" height="12" rx="2" fill="#808080" stroke="#606060" strokeWidth="1" />
        <rect x="58" y="88" width="12" height="12" rx="2" fill="#808080" stroke="#606060" strokeWidth="1" />
      </g>
    </svg>
  );
}
