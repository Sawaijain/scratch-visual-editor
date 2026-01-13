import React from "react";
import ScriptArea from "./ScriptArea";

export default function MidArea({ selectedSprite, onUpdateProgram, isPlaying }) {
  return (
    <div className="flex-1 h-full overflow-auto">
      {!selectedSprite ? (
        <div className="p-4 text-sm text-gray-600">Select a sprite to edit its scripts.</div>
      ) : (
        <ScriptArea
          spriteId={selectedSprite.id}
          program={selectedSprite.program}
          setProgram={(updater) => onUpdateProgram(selectedSprite.id, updater)}
          isPlaying={isPlaying}
        />
      )}
    </div>
  );
}
