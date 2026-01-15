import React from "react";
import Stage from "./Stage";

export default function PreviewArea({
  sprites,
  selectedSpriteId,
  onSelectSprite,
  onAddSprite,
  isPlaying,
  onTogglePlay,
  onUpdateSprite,
}) {
  const selectedSprite = sprites.find((s) => s.id === selectedSpriteId);
  const spriteTypes = [
    { value: "cat", label: "Cat" },
    { value: "dog", label: "Dog" },
    { value: "bird", label: "Bird" },
    { value: "robot", label: "Robot" },
    { value: "star", label: "Star" },
  ];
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

      {selectedSprite && (
        <div className="mt-4 mb-4 p-3 bg-gray-50 rounded border border-gray-200">
          <div className="text-sm font-semibold text-gray-700 mb-2">Sprite Type</div>
          <select
            value={selectedSprite.spriteType || "cat"}
            onChange={(e) => onUpdateSprite && onUpdateSprite(selectedSpriteId, { spriteType: e.target.value })}
            className="w-full px-2 py-1 text-sm border border-gray-300 rounded bg-white"
            disabled={isPlaying}
          >
            {spriteTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>
      )}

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
                  {sp.spriteType || "cat"} • x: {Math.round(sp.x)} y: {Math.round(sp.y)}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
