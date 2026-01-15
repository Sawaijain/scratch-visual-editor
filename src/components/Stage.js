import React from "react";
import CatSprite from "./CatSprite";
import DogSprite from "./DogSprite";
import BirdSprite from "./BirdSprite";
import RobotSprite from "./RobotSprite";
import StarSprite from "./StarSprite";

const STAGE_WIDTH = 480;
const STAGE_HEIGHT = 360;
const SPRITE_SIZE = 50; // Approximate size for collision detection

export function getSpriteAABB(sprite) {
  const x = (sprite.x ?? 0) + STAGE_WIDTH / 2;
  const y = (sprite.y ?? 0) + STAGE_HEIGHT / 2;
  return {
    minX: x - SPRITE_SIZE / 2,
    maxX: x + SPRITE_SIZE / 2,
    minY: y - SPRITE_SIZE / 2,
    maxY: y + SPRITE_SIZE / 2,
  };
}

export function aabbIntersects(a, b) {
  return !(a.maxX < b.minX || a.minX > b.maxX || a.maxY < b.minY || a.minY > b.maxY);
}

export default function Stage({ sprites, selectedSpriteId, onSelectSprite }) {
  return (
    <div
      className="relative bg-gradient-to-b from-blue-50 to-blue-100 border-2 border-gray-300 rounded-lg overflow-hidden"
      style={{ width: STAGE_WIDTH, height: STAGE_HEIGHT }}
    >
      {sprites.map((sprite) => {
        const x = (sprite.x ?? 0) + STAGE_WIDTH / 2;
        const y = (sprite.y ?? 0) + STAGE_HEIGHT / 2;
        const isSelected = sprite.id === selectedSpriteId;

        return (
          <div
            key={sprite.id}
            className="absolute cursor-pointer transition-transform"
            style={{
              left: `${x}px`,
              top: `${y}px`,
              transform: `translate(-50%, -50%) rotate(${sprite.rotation ?? 0}deg)`,
              filter: `hue-rotate(${sprite.hue ?? 0}deg)`,
              zIndex: isSelected ? 10 : 1,
            }}
            onClick={() => onSelectSprite(sprite.id)}
          >
            <div
              className={`absolute inset-0 border-2 rounded-full pointer-events-none ${
                isSelected ? "border-blue-500 border-dashed" : "border-transparent"
              }`}
              style={{
                width: `${SPRITE_SIZE}px`,
                height: `${SPRITE_SIZE}px`,
                transform: "translate(-50%, -50%)",
              }}
            />
            {sprite.spriteType === "dog" && <DogSprite />}
            {sprite.spriteType === "bird" && <BirdSprite />}
            {sprite.spriteType === "robot" && <RobotSprite />}
            {sprite.spriteType === "star" && <StarSprite />}
            {(!sprite.spriteType || sprite.spriteType === "cat") && <CatSprite />}
            {sprite.bubble && (
              <Bubble
                kind={sprite.bubble.kind}
                text={sprite.bubble.text}
                x={0}
                y={-60}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function Bubble({ kind, text, x, y }) {
  const isThink = kind === "think";
  return (
    <div
      className="absolute whitespace-nowrap"
      style={{
        left: `${x}px`,
        top: `${y}px`,
        transform: "translateX(-50%)",
      }}
    >
      <div
        className={`bg-white border-2 border-gray-800 rounded-lg px-3 py-2 text-sm font-medium text-gray-800 shadow-lg ${
          isThink ? "rounded-full" : ""
        }`}
      >
        <div className="flex items-center gap-1">
          {isThink ? (
            <>
              <span className="text-lg">...</span>
              <span>{text}</span>
            </>
          ) : (
            <span>{text}</span>
          )}
        </div>
      </div>
      <div
        className="absolute left-1/2 top-full w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-gray-800"
        style={{ transform: "translateX(-50%)" }}
      />
      <div
        className="absolute left-1/2 top-full w-0 h-0 border-l-6 border-r-6 border-t-6 border-transparent border-t-white"
        style={{ transform: "translate(-50%, -2px)" }}
      />
    </div>
  );
}
