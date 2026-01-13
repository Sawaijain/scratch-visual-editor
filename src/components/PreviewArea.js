import React from "react";
import Stage from "./Stage";

export default function PreviewArea({
  sprites,
  selectedSpriteId,
  onSelectSprite,
  onAddSprite,
  isPlaying,
  onTogglePlay,
}) {
  return (
    <div className="flex-none h-full overflow-y-auto p-3 w-full">
      <div className="flex items-center gap-2 mb-3">
        <button
          className={`px-3 py-1 rounded text-white ${
            isPlaying ? "bg-red-500 hover:bg-red-600" : "bg-green-600 hover:bg-green-700"
          }`}
          onClick={onTogglePlay}
        >
          {isPlaying ? "Stop" : "Play"}
        </button>

        <button
          className="px-3 py-1 rounded bg-gray-800 text-white hover:bg-gray-900"
          onClick={onAddSprite}
          disabled={isPlaying}
          title={isPlaying ? "Stop playback to add sprites" : "Add sprite"}
        >
          + Sprite
        </button>

        <div className="ml-auto text-xs text-gray-500">Multi-sprite stage</div>
      </div>

      <Stage sprites={sprites} selectedSpriteId={selectedSpriteId} onSelectSprite={onSelectSprite} />

      <div className="mt-4">
        <div className="text-sm font-semibold text-gray-700 mb-2">Sprites</div>
        <div className="flex flex-col gap-2">
          {sprites.map((sp) => (
            <button
              key={sp.id}
              className={`text-left px-3 py-2 rounded border ${
                sp.id === selectedSpriteId
                  ? "border-blue-400 bg-blue-50"
                  : "border-gray-200 bg-white hover:bg-gray-50"
              }`}
              onClick={() => onSelectSprite(sp.id)}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full bg-orange-400"
                  style={{ filter: `hue-rotate(${sp.hue ?? 0}deg)` }}
                />
                <div className="text-sm font-medium">{sp.name}</div>
                <div className="ml-auto text-xs text-gray-500">
                  x: {Math.round(sp.x)} y: {Math.round(sp.y)}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
